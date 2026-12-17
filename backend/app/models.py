from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    criteria_text = Column(Text, nullable=False)
    interview_duration_minutes = Column(Integer, default=30)
    created_at = Column(DateTime, default=utc_now)

    candidates = relationship("Candidate", back_populates="job", cascade="all, delete-orphan")
    evaluations = relationship("Evaluation", back_populates="job", cascade="all, delete-orphan")
    interviews = relationship("Interview", back_populates="job", cascade="all, delete-orphan")


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
    name = Column(String(200), nullable=False)
    email = Column(String(200), nullable=True)
    filename = Column(String(255), nullable=False)
    raw_text = Column(Text, nullable=True)
    github_url = Column(String(500), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    status = Column(String(50), default="UPLOADED", index=True)
    created_at = Column(DateTime, default=utc_now)

    job = relationship("Job", back_populates="candidates")
    evaluation = relationship("Evaluation", back_populates="candidate", uselist=False, cascade="all, delete-orphan")
    interview = relationship("Interview", back_populates="candidate", uselist=False, cascade="all, delete-orphan")


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False, unique=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
    total_score = Column(Float, default=0.0)
    skill_score = Column(Float, default=0.0)
    experience_score = Column(Float, default=0.0)
    portfolio_score = Column(Float, default=0.0)
    summary = Column(Text, nullable=True)
    pros = Column(Text, nullable=True)
    cons = Column(Text, nullable=True)
    github_verified = Column(Boolean, default=False)
    linkedin_verified = Column(Boolean, default=False)
    reasoning_trace = Column(Text, nullable=True)
    rank = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    candidate = relationship("Candidate", back_populates="evaluation")
    job = relationship("Job", back_populates="evaluations")


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False, unique=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
    scheduled_at = Column(DateTime, nullable=False, index=True)
    meet_link = Column(String(500), nullable=True)
    status = Column(String(50), default="SCHEDULED")
    created_at = Column(DateTime, default=utc_now)

    candidate = relationship("Candidate", back_populates="interview")
    job = relationship("Job", back_populates="interviews")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=True)
    action = Column(String(100), nullable=False)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)
