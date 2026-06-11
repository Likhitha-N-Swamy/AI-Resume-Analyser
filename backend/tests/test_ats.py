from app.services.ats import calculate_ats_match


def test_ats_perfect_match():
    r = calculate_ats_match(["python", "fastapi"], ["python", "fastapi"])
    assert r["score"] == 100.0
    assert set(r["matched_skills"]) == {"python", "fastapi"}
    assert r["missing_skills"] == []


def test_ats_synonym_django_fastapi():
    r = calculate_ats_match(["fastapi"], ["django"])
    assert r["score"] == 100.0


def test_ats_missing():
    # resume skills first, job required second
    r = calculate_ats_match(["java", "go"], ["python"])
    assert r["score"] == 0.0
    assert "python" in r["missing_skills"]
