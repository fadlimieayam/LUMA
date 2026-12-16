
from pydantic import BaseModel, Field


class CandidateEvaluation(BaseModel):
    candidate_name: str

    score: int = Field(ge=0, le=100)

    summary: str

    pros: list[str]

    cons: list[str]

    verification_status: str
