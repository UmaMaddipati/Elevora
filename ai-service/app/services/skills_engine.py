import json
import os
from functools import lru_cache
from typing import List, Dict

from sentence_transformers import SentenceTransformer, util

from ..schemas import (
    AnalysisResponse,
    Skill,
    RecommendedRole,
    WeekPlan,
    Resource,
)
from .ai_analyzer import enhance_analysis_with_ai

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")


@lru_cache(maxsize=1)
def load_model() -> SentenceTransformer:
    # Lightweight, widely used open-source model
    return SentenceTransformer("all-MiniLM-L6-v2")


def _load_json(name: str) -> List[Dict]:
    path = os.path.join(DATA_DIR, f"{name}.json")
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def load_skills() -> List[Dict]:
    return _load_json("skills")


def load_roles() -> List[Dict]:
    return _load_json("roles")


def load_resources() -> List[Dict]:
    return _load_json("resources")


def _find_role(target_role_id: str, roles: List[Dict]) -> Dict:
    for role in roles:
        if role.get("roleId") == target_role_id:
            return role
    # Fallback: first role or generic
    return roles[0] if roles else {
        "roleId": target_role_id,
        "roleName": target_role_id.replace("-", " ").title(),
        "requiredSkills": [],
        "description": "",
        "category": "General"
    }


def analyze_resume_for_role(resume_text: str, target_role_id: str) -> AnalysisResponse:
    skills = load_skills()
    roles = load_roles()
    resources = load_resources()

    role = _find_role(target_role_id, roles)
    required_skill_names = role.get("requiredSkills", [])
    
    # Debug: Log the role being analyzed
    print(f"🎯 Analyzing for role: {role.get('roleName')} (ID: {target_role_id})")
    print(f"📋 Required skills for this role: {required_skill_names}")

    # Build corpus: prefer comparing only against the target role's required skills.
    # If the role has no required skills, fall back to the global skill catalog.
    model = load_model()
    if required_skill_names:
        skill_names = required_skill_names
    else:
        skill_names = [s["name"] for s in skills] if skills else []

    if not skill_names:
        # Fallback simple response
        return AnalysisResponse(
            targetRoleId=role["roleId"],
            targetRoleName=role["roleName"],
            matchScore=50.0,
            matchedSkills=[
                Skill(name="Python", matched=True, confidence=0.8),
                Skill(name="SQL", matched=True, confidence=0.7),
            ],
            missingSkills=[
                Skill(name="Machine Learning", matched=False),
                Skill(name="Data Visualization", matched=False),
            ],
            recommendedRoles=[
                RecommendedRole(
                    roleId=role["roleId"],
                    roleName=role["roleName"],
                    matchScore=70.0,
                    reason="Basic heuristic match due to missing skill catalog",
                )
            ],
            learningRoadmap=[],
        )

    # Hybrid approach: keyword matching + embedding similarity
    resume_lower = resume_text.lower()
    matched_skills: List[Skill] = []
    missing_skills: List[Skill] = []
    
    # Skill name variations/aliases for better matching
    skill_variations = {
        "scikit-learn": ["scikit-learn", "scikit learn", "sklearn", "scikit"],
        "node.js": ["node.js", "nodejs", "node js", "node"],
        "react": ["react", "reactjs", "react.js"],
        "javascript": ["javascript", "js", "ecmascript"],
        "typescript": ["typescript", "ts"],
        "machine learning": ["machine learning", "ml", "machine-learning"],
        "deep learning": ["deep learning", "dl", "deep-learning"],
        "data visualization": ["data visualization", "data viz", "dataviz"],
        "rest apis": ["rest api", "restapis", "restful api", "rest"],
    }
    
    # First pass: keyword matching (case-insensitive with variations)
    keyword_matched = set()
    for skill in skill_names:
        skill_lower = skill.lower()
        # Check exact match
        if skill_lower in resume_lower:
            keyword_matched.add(skill)
        # Check variations
        elif skill_lower in skill_variations:
            for variation in skill_variations[skill_lower]:
                if variation in resume_lower:
                    keyword_matched.add(skill)
                    break
    
    # Second pass: embedding similarity for all skills
    resume_emb = model.encode(resume_text, convert_to_tensor=True)
    skill_embs = model.encode(skill_names, convert_to_tensor=True)
    cos_scores = util.cos_sim(resume_emb, skill_embs)[0]
    
    # Lower threshold for better matching
    EMBEDDING_THRESHOLD = 0.25  # Lowered from 0.45
    
    for name, score in zip(skill_names, cos_scores):
        conf = float(score)
        is_keyword_match = name in keyword_matched
        
        # Match if keyword found OR embedding similarity is above threshold
        if is_keyword_match or conf >= EMBEDDING_THRESHOLD:
            # Boost confidence if keyword match
            final_conf = max(conf, 0.7 if is_keyword_match else conf)
            matched_skills.append(Skill(name=name, matched=True, confidence=min(1.0, final_conf)))
        else:
            missing_skills.append(Skill(name=name, matched=False, confidence=max(0.0, conf)))

    # Compute overall match score based on required skills coverage
    if required_skill_names:
        required_matched = [
            s for s in matched_skills if s.name in required_skill_names
        ]
        coverage = len(required_matched) / max(len(required_skill_names), 1)
    else:
        coverage = len(matched_skills) / max(len(skill_names), 1)

    avg_conf = (
        sum(s.confidence or 0.0 for s in matched_skills) / max(len(matched_skills), 1)
        if matched_skills
        else 0.0
    )
    match_score = round((0.7 * coverage + 0.3 * avg_conf) * 100, 1)

    # Recommended roles: simple heuristic based on overlap of required skills
    recommended_roles: List[RecommendedRole] = []
    for r in roles:
        r_required = set(r.get("requiredSkills", []))
        if not r_required:
            continue
        matched_names = {s.name for s in matched_skills}
        overlap = len(r_required & matched_names) / len(r_required)
        if overlap <= 0:
            continue
        recommended_roles.append(
            RecommendedRole(
                roleId=r["roleId"],
                roleName=r["roleName"],
                matchScore=round(overlap * 100, 1),
                reason=f"{int(overlap * 100)}% of core skills matched",
            )
        )

    recommended_roles.sort(key=lambda r: r.matchScore, reverse=True)
    recommended_roles = recommended_roles[:5]

    # Generate roadmap: ONLY use missing skills that are required for the target role
    # This ensures the roadmap is relevant to the selected role
    missing_names = [s.name for s in missing_skills if s.name in required_skill_names]
    
    # If all required skills are matched, show a completion message instead of random skills
    if not missing_names:
        # All required skills matched - create a congratulatory roadmap
        week_plans = [
            WeekPlan(
                week=1,
                title="Congratulations! You have all required skills",
                skills=[],
                resources=[
                    Resource(
                        title="Continue building projects",
                        url="https://github.com",
                        type="practice"
                    )
                ]
            )
        ]
        return AnalysisResponse(
            targetRoleId=role["roleId"],
            targetRoleName=role["roleName"],
            matchScore=match_score,
            matchedSkills=matched_skills,
            missingSkills=missing_skills,
            recommendedRoles=recommended_roles,
            learningRoadmap=week_plans,
        )

    week_plans: List[WeekPlan] = []
    week = 1
    for i in range(0, len(missing_names), 3):
        chunk = missing_names[i : i + 3]

        # Attach resources for these skills - ONLY resources relevant to target role
        week_resources: List[Resource] = []
        for res in resources:
            tags = res.get("skills", [])
            # Only include resources that match skills in this week's chunk
            # AND are relevant to the target role (tags should overlap with required_skill_names)
            resource_matches_chunk = any(skill in tags for skill in chunk)
            resource_relevant_to_role = any(tag in required_skill_names for tag in tags)
            
            # Include resource if it matches the chunk skills AND is relevant to the role
            if resource_matches_chunk and resource_relevant_to_role:
                week_resources.append(
                    Resource(
                        title=res["title"],
                        url=res["url"],
                        type=res.get("type", "article"),
                    )
                )

        week_plans.append(
            WeekPlan(
                week=week,
                title=f"Week {week}: Focus on {', '.join(chunk)}",
                skills=chunk,
                resources=week_resources[:5],
            )
        )
        week += 1

    # Enhance with AI if available
    try:
        enhanced_roadmap, enhanced_roles = enhance_analysis_with_ai(
            resume_text=resume_text,
            target_role=role,
            all_skills=skills,
            matched_skills=matched_skills,
            missing_skills=missing_skills,
            base_roadmap=week_plans,
            base_recommended_roles=recommended_roles
        )
        week_plans = enhanced_roadmap
        recommended_roles = enhanced_roles[:5]  # Limit to top 5
        print("✨ Enhanced analysis with AI insights")
    except Exception as e:
        print(f"⚠️  AI enhancement failed, using base analysis: {e}")

    return AnalysisResponse(
        targetRoleId=role["roleId"],
        targetRoleName=role["roleName"],
        matchScore=match_score,
        matchedSkills=matched_skills,
        missingSkills=missing_skills,
        recommendedRoles=recommended_roles,
        learningRoadmap=week_plans,
    )


