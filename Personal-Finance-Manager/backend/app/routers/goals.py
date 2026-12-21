from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.calculations import describe_goal
from app.database import get_database_session
from app.dependencies import get_current_user
from app.models import Goal, Transaction, User
from app.schemas import GoalCreate, GoalResponse, GoalUpdate
from app.services import find_owned_or_404

router = APIRouter(prefix="/api/goals", tags=["Goals"])

DUPLICATE_BUDGET_MESSAGE = "You already have a budget for this category"


def raise_duplicate_budget():
    raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=DUPLICATE_BUDGET_MESSAGE)


@router.get("", response_model=list[GoalResponse])
def list_goals(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    today = date.today()
    goals = session.scalars(
        select(Goal).where(Goal.user_id == current_user.id).order_by(Goal.goal_type.desc(), Goal.created_at, Goal.id)
    ).all()
    return [describe_goal(session, goal, today) for goal in goals]


@router.post("", response_model=GoalResponse, status_code=status.HTTP_201_CREATED)
def create_goal(
    new_goal: GoalCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    if new_goal.goal_type == "budget":
        existing_budget = session.scalar(
            select(Goal).where(Goal.user_id == current_user.id, Goal.category == new_goal.category)
        )
        if existing_budget is not None:
            raise_duplicate_budget()

    goal = Goal(user_id=current_user.id, **new_goal.model_dump())
    session.add(goal)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise_duplicate_budget()
    session.refresh(goal)
    return describe_goal(session, goal, date.today())


@router.patch("/{goal_id}", response_model=GoalResponse)
def update_goal(
    goal_id: int,
    changes: GoalUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    goal = find_owned_or_404(session, Goal, goal_id, current_user.id)
    for field_name, value in changes.model_dump(exclude_unset=True).items():
        if field_name in ("name", "target_amount") and value is None:
            continue
        if field_name == "deadline" and goal.goal_type == "budget":
            continue
        setattr(goal, field_name, value)
    session.commit()
    session.refresh(goal)
    return describe_goal(session, goal, date.today())


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    goal = find_owned_or_404(session, Goal, goal_id, current_user.id)
    session.execute(update(Transaction).where(Transaction.goal_id == goal.id).values(goal_id=None))
    session.delete(goal)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
