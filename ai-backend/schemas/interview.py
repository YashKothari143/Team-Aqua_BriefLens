from typing import List
from pydantic import BaseModel, Field


class ClarificationQuestion(BaseModel):
    id: str = Field(
        min_length=1,
        description="Unique identifier for the question, e.g., Q1, Q2.",
    )
    target_issue: str = Field(
        description="The unclear or missing requirement this addresses."
    )
    question: str = Field(
        min_length=1,
        description="Clear, concise, professional question to ask the client.",
    )
    options: List[str] = Field(
        default_factory=list,
        description="Optional multiple-choice suggestions to make it easier for the client to answer.",
    )


class InterviewQuestionsResult(BaseModel):
    project_id: str = Field(description="Unique project identifier or session key.")
    questions: List[ClarificationQuestion] = Field(
        default_factory=list,
        description="List of prioritized clarification questions.",
    )