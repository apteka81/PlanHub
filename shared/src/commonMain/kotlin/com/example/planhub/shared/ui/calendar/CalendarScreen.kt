package com.example.planhub.shared.ui.calendar

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.planhub.shared.domain.models.Event
import com.example.planhub.shared.domain.models.EventType
import kotlinx.datetime.Clock
import kotlinx.datetime.Instant
import kotlinx.datetime.TimeZone
import kotlinx.datetime.toLocalDateTime

@Composable
fun CalendarScreen(
    events: List<Event>,
    modifier: Modifier = Modifier
) {
    val scrollState = rememberScrollState()
    val textMeasurer = rememberTextMeasurer()

    val hourHeight = 60.dp
    val timeWidth = 60.dp

    Box(modifier = modifier.fillMaxSize().background(Color(0xFFFAFAFA))) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(bottom = 16.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(hourHeight * 24)
            ) {
                // Draw hour lines and time
                Canvas(modifier = Modifier.fillMaxSize()) {
                    for (hour in 0..24) {
                        val y = (hour * hourHeight.toPx())

                        // Draw line
                        drawLine(
                            color = Color.LightGray.copy(alpha = 0.5f),
                            start = Offset(timeWidth.toPx(), y),
                            end = Offset(size.width, y),
                            strokeWidth = 1f
                        )

                        // Draw time text
                        if (hour > 0 && hour < 24) {
                            val timeText = "${hour.toString().padStart(2, '0')}:00"
                            val textLayoutResult = textMeasurer.measure(
                                text = timeText,
                                style = TextStyle(color = Color.Gray, fontSize = 12.sp)
                            )
                            drawText(
                                textLayoutResult = textLayoutResult,
                                topLeft = Offset(
                                    (timeWidth.toPx() - textLayoutResult.size.width) / 2f,
                                    y - textLayoutResult.size.height / 2f
                                )
                            )
                        }
                    }
                }

                // Draw events
                events.forEach { event ->
                    val tz = TimeZone.currentSystemDefault()
                    val startDt = Instant.fromEpochMilliseconds(event.startTimeEpochMs).toLocalDateTime(tz)
                    val endDt = Instant.fromEpochMilliseconds(event.endTimeEpochMs).toLocalDateTime(tz)

                    val startHour = startDt.hour + startDt.minute / 60f
                    var endHour = endDt.hour + endDt.minute / 60f
                    if (endHour <= startHour && endDt.date != startDt.date) {
                        endHour += 24f // Crosses midnight
                    }

                    val yOffset = startHour * hourHeight.value
                    val eventHeight = (endHour - startHour) * hourHeight.value

                    Box(
                        modifier = Modifier
                            .padding(start = timeWidth, end = 8.dp)
                            .offset(y = yOffset.dp)
                            .height(eventHeight.dp)
                            .fillMaxWidth()
                            .background(
                                color = if (event.type == EventType.SHIFT) Color(0xFFE3F2FD) else Color(0xFFF3E5F5),
                                shape = MaterialTheme.shapes.small
                            )
                            .padding(4.dp)
                    ) {
                        Column {
                            Text(text = event.title, style = MaterialTheme.typography.labelMedium, color = Color.Black)
                            if (event.description.isNotBlank()) {
                                Text(text = event.description, style = MaterialTheme.typography.bodySmall, color = Color.DarkGray)
                            }
                        }
                    }

                    // Draw Travel Time Before (Hatching pattern conceptually, here we just use semi-transparent box)
                    event.travelTime?.let { travel ->
                        val travelHours = travel.beforeDurationMs / (1000f * 60 * 60)
                        val travelYOffset = (startHour - travelHours) * hourHeight.value
                        val travelHeight = travelHours * hourHeight.value

                        Box(
                            modifier = Modifier
                                .padding(start = timeWidth, end = 8.dp)
                                .offset(y = travelYOffset.dp)
                                .height(travelHeight.dp)
                                .fillMaxWidth()
                                .background(
                                    color = Color.LightGray.copy(alpha = 0.5f),
                                    shape = MaterialTheme.shapes.small
                                )
                        ) {
                            Text(text = "Travel", fontSize = 10.sp, modifier = Modifier.padding(2.dp))
                        }
                    }
                }
            }
        }
    }
}
