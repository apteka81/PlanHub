package com.example.planhub.shared.domain.models

import kotlinx.serialization.Serializable

@Serializable
data class Event(
    val id: String,
    val title: String,
    val description: String = "",
    val startTimeEpochMs: Long,
    val endTimeEpochMs: Long,
    val isAllDay: Boolean = false,
    val type: EventType = EventType.STANDARD,
    val travelTime: TravelTime? = null,
    val noteRefId: String? = null,
    val participants: List<String> = emptyList(),
    val visibility: EventVisibility = EventVisibility.PRIVATE,
    val parentRoutineId: String? = null
)

enum class EventType {
    STANDARD, SHIFT, ROUTINE
}

enum class EventVisibility {
    PRIVATE, SHARED
}

@Serializable
data class TravelTime(
    val beforeDurationMs: Long,
    val afterDurationMs: Long
)
