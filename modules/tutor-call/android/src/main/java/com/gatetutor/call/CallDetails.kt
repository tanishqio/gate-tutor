package com.gatetutor.call

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/** What the notification shows. The words come from the app, so they are all in one place. */
class CallDetails : Record {
  @Field val title: String = ""
  @Field val text: String = ""
  @Field val muted: Boolean = false
  @Field val muteLabel: String = ""
  @Field val startedAt: Double? = null
}
