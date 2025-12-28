import pytest
from app.services import skills_engine
from app.services.skills_engine import analyze_resume_for_role


class DummyModel:
    def encode(self, texts, convert_to_tensor=False):
        # simple deterministic embedding: length of text
        if isinstance(texts, list):
            return [len(t) for t in texts]
        return len(texts)


def monkeypatch_model(monkeypatch):
    # Monkeypatch load_model to return DummyModel and util.cos_sim
    monkeypatch.setattr(skills_engine, 'load_model', lambda: DummyModel())

    def fake_cos_sim(a, b):
        # a is resume embedding (int), b is list of skill embeddings
        # return a matrix-like object; we'll return a list-of-lists
        return [[min(1.0, float(a) / (1 + float(v))) for v in b]]

    monkeypatch.setattr(skills_engine.util, 'cos_sim', fake_cos_sim)


def test_missing_skills_scoped_to_role(monkeypatch):
    monkeypatch_model(monkeypatch)

    resume_text = "Experienced backend developer with Node.js, Express, Docker"
    # Choose backend-developer role which requires MongoDB and Linux etc.
    result = analyze_resume_for_role(resume_text, 'backend-developer')

    # The missingSkills should only include skills from the backend role's requiredSkills
    required = set(result.learningRoadmap[0].skills) if result.learningRoadmap else set()

    # Confirm that all missingSkills names are subset of the role required skills
    role_required = set([
        "Node.js",
        "JavaScript",
        "TypeScript",
        "Express",
        "MongoDB",
        "REST APIs",
        "Git",
        "Linux",
        "Docker"
    ])

    missing_names = set([s.name for s in result.missingSkills])

    assert missing_names.issubset(role_required)
