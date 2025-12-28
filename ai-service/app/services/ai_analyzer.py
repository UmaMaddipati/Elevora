"""
AI-powered skill gap analyzer using OpenAI or similar APIs
Falls back to rule-based analysis if API is unavailable
"""
import os
import json
from typing import List, Dict, Optional
from ..schemas import Skill, RecommendedRole, WeekPlan, Resource

# Try to import OpenAI (optional dependency)
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    openai = None

# Configuration
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
USE_AI_API = OPENAI_AVAILABLE and OPENAI_API_KEY is not None


def analyze_with_ai(
    resume_text: str,
    target_role: Dict,
    all_skills: List[Dict],
    matched_skills: List[Skill],
    missing_skills: List[Skill]
) -> Optional[Dict]:
    """
    Use AI API to generate personalized skill gap analysis and learning roadmap.
    Returns None if API is unavailable or fails.
    """
    if not USE_AI_API:
        return None
    
    try:
        client = openai.OpenAI(api_key=OPENAI_API_KEY)
        
        # Prepare context
        role_name = target_role.get("roleName", "")
        required_skills = target_role.get("requiredSkills", [])
        matched_skill_names = [s.name for s in matched_skills]
        missing_skill_names = [s.name for s in missing_skills if s.name in required_skills]
        
        prompt = f"""You are a career advisor analyzing a resume for a {role_name} position.

Target Role: {role_name}
Required Skills: {', '.join(required_skills)}

Resume Summary: {resume_text[:2000]}...

Matched Skills: {', '.join(matched_skill_names)}
Missing Required Skills: {', '.join(missing_skill_names)}

Provide a JSON response with:
1. Detailed skill gap analysis
2. Personalized learning roadmap (week-by-week plan)
3. Curated learning resources (free/open-source preferred)
4. Recommended alternative roles based on current skills

Format as JSON with this structure:
{{
  "skillGaps": [
    {{"skill": "Skill Name", "priority": "high/medium/low", "reason": "why it's important"}}
  ],
  "roadmap": [
    {{
      "week": 1,
      "title": "Week title",
      "skills": ["skill1", "skill2"],
      "resources": [
        {{"title": "Resource name", "url": "https://...", "type": "course/video/article"}}
      ]
    }}
  ],
  "recommendedRoles": [
    {{"roleName": "Role", "matchScore": 85, "reason": "explanation"}}
  ]
}}
"""

        response = client.chat.completions.create(
            model="gpt-4o-mini",  # Cost-effective model, can use "gpt-4" for better results
            messages=[
                {"role": "system", "content": "You are a helpful career advisor. Always respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        
        content = response.choices[0].message.content
        
        # Extract JSON from response (handle markdown code blocks)
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()
        
        ai_analysis = json.loads(content)
        return ai_analysis
        
    except Exception as e:
        print(f"⚠️  AI API error: {e}")
        return None


def enhance_analysis_with_ai(
    resume_text: str,
    target_role: Dict,
    all_skills: List[Dict],
    matched_skills: List[Skill],
    missing_skills: List[Skill],
    base_roadmap: List[WeekPlan],
    base_recommended_roles: List[RecommendedRole]
) -> tuple[List[WeekPlan], List[RecommendedRole]]:
    """
    Enhance the analysis with AI-generated insights.
    Falls back to base analysis if AI is unavailable.
    """
    ai_result = analyze_with_ai(resume_text, target_role, all_skills, matched_skills, missing_skills)
    
    if not ai_result:
        return base_roadmap, base_recommended_roles
    
    # Enhance roadmap with AI suggestions
    enhanced_roadmap = []
    if "roadmap" in ai_result:
        for week_data in ai_result["roadmap"]:
            resources = [
                Resource(
                    title=r.get("title", ""),
                    url=r.get("url", ""),
                    type=r.get("type", "article")
                )
                for r in week_data.get("resources", [])
            ]
            enhanced_roadmap.append(
                WeekPlan(
                    week=week_data.get("week", 1),
                    title=week_data.get("title", ""),
                    skills=week_data.get("skills", []),
                    resources=resources
                )
            )
    
    # Enhance recommended roles with AI insights
    enhanced_roles = base_recommended_roles.copy()
    if "recommendedRoles" in ai_result:
        for ai_role in ai_result["recommendedRoles"]:
            # Add AI-suggested roles if not already present
            role_name = ai_role.get("roleName", "")
            if not any(r.roleName == role_name for r in enhanced_roles):
                enhanced_roles.append(
                    RecommendedRole(
                        roleId=role_name.lower().replace(" ", "-"),
                        roleName=role_name,
                        matchScore=ai_role.get("matchScore", 0),
                        reason=ai_role.get("reason", "AI-recommended based on your profile")
                    )
                )
    
    # Use AI roadmap if available, otherwise use base
    return enhanced_roadmap if enhanced_roadmap else base_roadmap, enhanced_roles

