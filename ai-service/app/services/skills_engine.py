import json
import os
import asyncio
from typing import List, Dict

import google.generativeai as genai

from app.schemas import (
    AnalysisResponse,
    Skill,
    RecommendedRole,
    WeekPlan,
    Resource,
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")

def _load_json(name: str) -> List[Dict]:
    path = os.path.join(DATA_DIR, f"{name}.json")
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def load_roles() -> List[Dict]:
    return _load_json("roles")

def _find_role(target_role_id: str, roles: List[Dict]) -> Dict:
    for role in roles:
        if role.get("roleId") == target_role_id:
            return role
    raise ValueError(f"Unknown target role: {target_role_id}")

# Configure Gemini with environment variable
api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("WARNING: GEMINI_API_KEY environment variable not set.")
genai.configure(api_key=api_key)

def get_gemini_model():
    # Use gemini-2.5-flash for very fast, capable reasoning
    return genai.GenerativeModel('gemini-2.5-flash')

def _skill_in_resume(skill: str, resume_text: str) -> bool:
    return skill.casefold() in resume_text.casefold()

def _fallback_analysis(resume_text: str, target_role: Dict, roles: List[Dict]) -> AnalysisResponse:
    def role_score(candidate_role: Dict) -> int:
        required_skills = candidate_role.get("requiredSkills", [])
        if not required_skills:
            return 0
        matched_count = sum(_skill_in_resume(skill, resume_text) for skill in required_skills)
        return round(matched_count / len(required_skills) * 100)

    target_skills = target_role.get("requiredSkills", [])
    matched_skills = [
        Skill(name=skill, matched=True, confidence=1.0)
        for skill in target_skills
        if _skill_in_resume(skill, resume_text)
    ]
    missing_skills = [
        Skill(name=skill, matched=False, confidence=0.0)
        for skill in target_skills
        if not _skill_in_resume(skill, resume_text)
    ]

    alternatives = sorted(
        (candidate for candidate in roles if candidate.get("roleId") != target_role.get("roleId")),
        key=role_score,
        reverse=True,
    )[:6]
    recommended_roles = [
        RecommendedRole(
            roleId=candidate["roleId"],
            roleName=candidate["roleName"],
            matchScore=role_score(candidate),
            reason="Calculated from the skills found in the resume while AI is unavailable.",
        )
        for candidate in alternatives
    ]

    return AnalysisResponse(
        targetRoleId=target_role["roleId"],
        targetRoleName=target_role["roleName"],
        matchScore=role_score(target_role),
        matchedSkills=matched_skills,
        missingSkills=missing_skills,
        recommendedRoles=recommended_roles,
        learningRoadmap=[],
    )

async def analyze_resume_for_role(resume_text: str, target_role_id: str) -> AnalysisResponse:
    roles = load_roles()
    role = _find_role(target_role_id, roles)
    
    model = get_gemini_model()
    required_skills_json = json.dumps(role.get('requiredSkills', []))
    available_roles_json = json.dumps([
        {"roleId": candidate.get("roleId"), "roleName": candidate.get("roleName"), "requiredSkills": candidate.get("requiredSkills", [])}
        for candidate in roles
    ])

    prompt = f"""
    You are an expert technical recruiter and career counselor.
    Analyze the following resume text against the selected role and every available alternative role.
    The selected role is: "{role.get('roleName')}".

    The officially recognized REQUIRED SKILLS for this role are strictly defined by this JSON array:
    {required_skills_json}

    All available roles and their required skills are:
    {available_roles_json}

    Resume Text:
    {resume_text}

    Generate a highly detailed and personalized analysis strictly following these rules:
    1. Assess the resume against the provided JSON array of REQUIRED SKILLS ONLY. 
    2. Output "matchedSkills" where the "name" must be an EXACT string match from the REQUIRED SKILLS array.
    3. Output "missingSkills" where the "name" must be an EXACT string match from the REQUIRED SKILLS array. 
       - CRITICAL RULE: Every single string in the {required_skills_json} array MUST appear exactly once in your output, either in "matchedSkills" or "missingSkills". DO NOT add any extra skills.
    4. Calculate the selected role's matchScore (0.0 to 100.0) from the same resume evidence used for matchedSkills and missingSkills.
    5. Evaluate every available role using the same resume evidence and the same scoring method, then return up to 6 alternatives (excluding the selected role) with matchScores out of 100 and a detailed 'reason' for each.
    6. Generate a comprehensive learning roadmap spanning up to 8 weeks focusing strictly on teaching the "missingSkills".
       - For each week, provide a focus title and list the specific missing skills to learn.
       - Provide 3 to 5 realistic online learning resources (e.g., courses, documentation) per week.
       
    Output the result STRICTLY as a valid JSON object matching this schema exactly.
    IMPORTANT: For every object in "matchedSkills" and "missingSkills", the "name" field MUST be an exact, literal match to one of the elements in this array: {required_skills_json}. Do not add extra words or examples.
    
    {{
    "matchScore": 85,
      "matchedSkills": [
        {{"name": "insert_exact_skill_string_here", "matched": true, "confidence": 0.9}}
      ],
      "missingSkills": [
        {{"name": "insert_exact_skill_string_here", "matched": false, "confidence": 0.0}}
      ],
      "recommendedRoles": [
        {{"roleId": "backend-developer", "roleName": "Backend Developer", "matchScore": 90.0, "reason": "Strong basics"}}
      ],
      "learningRoadmap": [
        {{
          "week": 1,
          "title": "Mastering Containerization",
          "skills": ["Docker"],
          "resources": [
            {{"title": "Docker for Beginners", "url": "https://www.docker.com/101-tutorial/", "type": "course"}}
          ]
        }}
      ]
    }}
    
    Make sure the response is purely the JSON.
    """
    
    try:
        response = await asyncio.wait_for(
            model.generate_content_async(
                prompt,
                generation_config={
                    "temperature": 0.2,
                    "max_output_tokens": 4096,
                    "response_mime_type": "application/json",
                },
            ),
            timeout=110,
        )
        text = response.text
        
        # Clean markdown formatting if present
        if text.startswith("```json"):
            text = text[7:]
        if text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
            
        data = json.loads(text.strip())
        
        valid_skills = set(role.get('requiredSkills', []))
        
        filtered_matched = []
        for s in data.get("matchedSkills", []):
            name = s.get("name")
            if name in valid_skills:
                filtered_matched.append(Skill(name=name, matched=True, confidence=s.get("confidence", 1.0)))

        filtered_missing = []
        for s in data.get("missingSkills", []):
            name = s.get("name")
            if name in valid_skills:
                filtered_missing.append(Skill(name=name, matched=False, confidence=s.get("confidence", 0.0)))
                
        # Fill in any required skills the AI might have skipped or hallucinated away
        matched_names = {s.name for s in filtered_matched}
        missing_names = {s.name for s in filtered_missing}
        
        for req_skill in valid_skills:
            if req_skill not in matched_names and req_skill not in missing_names:
                filtered_missing.append(Skill(name=req_skill, matched=False, confidence=0.0))
                
        matched_skills = filtered_matched
        missing_skills = filtered_missing
        
        known_roles = {candidate.get("roleId"): candidate for candidate in roles}
        recommended_roles = [
            RecommendedRole(
                roleId=r.get("roleId"),
                roleName=known_roles[r.get("roleId")]["roleName"],
                matchScore=max(0, min(100, round(float(r.get("matchScore", 0.0))))),
                reason=r.get("reason", "Good fit based on profile")
            )
            for r in data.get("recommendedRoles", [])
            if r.get("roleId") in known_roles and r.get("roleId") != role["roleId"]
        ]
        
        learning_roadmap = []
        for wp in data.get("learningRoadmap", []):
            resources = [
                Resource(title=res.get("title", ""), url=res.get("url", ""), type=res.get("type", "article"))
                for res in wp.get("resources", [])
            ]
            learning_roadmap.append(WeekPlan(
                week=wp.get("week", 1),
                title=wp.get("title", f"Week {wp.get('week', 1)}"),
                skills=wp.get("skills", []),
                resources=resources
            ))
            
        ai_match_score = max(0, min(100, round(float(data.get("matchScore")))))

        return AnalysisResponse(
            targetRoleId=role["roleId"],
            targetRoleName=role["roleName"],
            matchScore=ai_match_score,
            matchedSkills=matched_skills,
            missingSkills=missing_skills,
            recommendedRoles=recommended_roles,
            learningRoadmap=learning_roadmap,
        )
        
    except Exception as e:
        print(f"Direct AI Analysis heavily failed: {e}")
        return _fallback_analysis(resume_text, role, roles)
