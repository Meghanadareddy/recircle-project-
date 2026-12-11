from enum import StrEnum


class RoleEnum(StrEnum):
    USER = "user"
    FACTORY = "factory"
    ADMIN = "admin"

class ListingStatus(StrEnum):
    ACTIVE = "active"
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class PickupStatus(StrEnum):
    REQUESTED = "requested"
    ACCEPTED = "accepted"
    SCHEDULED = "scheduled"
    IN_TRANSIT = "in_transit"
    ARRIVED = "arrived"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class TransactionType(StrEnum):
    CREDIT = "credit"
    DEBIT = "debit"
    REDEMPTION = "redemption"
    BONUS = "bonus"

class NotificationType(StrEnum):
    REQUEST = "request"
    STATUS = "status"
    REWARD = "reward"
    SYSTEM = "system"
    CHAT = "chat"
