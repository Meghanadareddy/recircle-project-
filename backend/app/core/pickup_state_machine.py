from fastapi import status

from app.core.exceptions import AppException


class PickupStateMachine:
    # State transitions map
    TRANSITIONS: dict[str, set[str]] = {
        "pending": {"accepted", "rejected", "scheduled", "driver_assigned", "in_transit", "arrived", "collected", "processing", "completed", "cancelled"},
        "requested": {"accepted", "rejected", "scheduled", "driver_assigned", "in_transit", "arrived", "collected", "processing", "completed", "cancelled"},
        "accepted": {"scheduled", "driver_assigned", "in_transit", "arrived", "collected", "processing", "completed", "cancelled"},
        "scheduled": {"driver_assigned", "in_transit", "arrived", "collected", "processing", "completed", "cancelled"},
        "driver_assigned": {"in_transit", "arrived", "collected", "processing", "completed", "cancelled"},
        "in_transit": {"arrived", "collected", "processing", "completed", "cancelled"},
        "arrived": {"collected", "processing", "completed", "cancelled"},
        "collected": {"processing", "recycled", "completed", "cancelled"},
        "processing": {"recycled", "completed", "cancelled"},
        "recycled": {"completed", "cancelled"},
        "completed": set(),
        "rejected": set(),
        "cancelled": set()
    }

    @classmethod
    def validate_transition(cls, current_status: str, next_status: str) -> None:
        """
        Validates transition integrity from the current operational status to the target status.
        Raises AppException if transition is illegal.
        """
        current_status = current_status.lower()
        next_status = next_status.lower()

        if current_status == next_status:
            return

        allowed = cls.TRANSITIONS.get(current_status, set())
        if next_status not in allowed:
            raise AppException(
                code="INVALID_STATUS_TRANSITION",
                message=f"Illegal operational transition. Cannot move pickup status from '{current_status}' to '{next_status}'.",
                status_code=status.HTTP_400_BAD_REQUEST
            )
