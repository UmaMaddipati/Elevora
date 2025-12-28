from typing import List, Optional
from pydantic import BaseModel


class Skill(BaseModel):
    name: str
    matched: bool
    confidence: Optional[float] = None


class RecommendedRole(BaseModel):
    roleId: str
    roleName: str
    matchScore: float
    reason: str


class Resource(BaseModel):
    title: str
    url: str
    type: str


class WeekPlan(BaseModel):
    week: int
    title: str
    skills: List[str]
    resources: List[Resource]


class AnalysisResponse(BaseModel):
    targetRoleId: str
    targetRoleName: str
    matchScore: float
    matchedSkills: List[Skill]
    missingSkills: List[Skill]
    recommendedRoles: List[RecommendedRole]
    learningRoadmap: List[WeekPlan]


