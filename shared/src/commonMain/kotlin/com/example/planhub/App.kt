package com.example.planhub

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeContentPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import com.example.planhub.shared.domain.models.Event
import com.example.planhub.shared.domain.models.EventType
import com.example.planhub.shared.domain.models.TravelTime
import com.example.planhub.shared.ui.calendar.CalendarScreen
import kotlinx.datetime.Clock
import kotlin.time.Duration.Companion.hours

@Composable
@Preview
fun App() {
    MaterialTheme {
        Column(
            modifier = Modifier
                .background(MaterialTheme.colorScheme.background)
                .safeContentPadding()
                .fillMaxSize()
        ) {
            val now = Clock.System.now()

            // Dummy 24h shift crossing midnight
            val shiftEvent = Event(
                id = "1",
                title = "Дежурство (Смена)",
                description = "24 часа",
                startTimeEpochMs = now.toEpochMilliseconds(),
                endTimeEpochMs = now.plus(24.hours).toEpochMilliseconds(),
                type = EventType.SHIFT,
                travelTime = TravelTime(
                    beforeDurationMs = 1.hours.inWholeMilliseconds,
                    afterDurationMs = 1.hours.inWholeMilliseconds
                )
            )

            // Dummy routine event
            val routineEvent = Event(
                id = "2",
                title = "Тренировка",
                description = "Тренажерный зал",
                startTimeEpochMs = now.plus(3.hours).toEpochMilliseconds(),
                endTimeEpochMs = now.plus(4.hours).toEpochMilliseconds(),
                type = EventType.ROUTINE
            )

            CalendarScreen(events = listOf(shiftEvent, routineEvent))
        }
    }
}
