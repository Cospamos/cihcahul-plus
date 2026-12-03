package com.constinox.cihcahul_plus

import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import javax.xml.parsers.DocumentBuilderFactory

/** RemoteViews can only inflate a short list of classes; anything else makes the widget show "can't add". */
class WidgetLayoutTest {
    private val allowed = setOf(
        "FrameLayout", "LinearLayout", "RelativeLayout", "GridLayout", "AbsoluteLayout", "TextView", "Button",
        "ImageView", "ImageButton", "ProgressBar", "Chronometer", "TextClock", "AnalogClock", "ViewFlipper",
        "ListView", "GridView", "StackView", "AdapterViewFlipper", "ViewStub",
    )

    @Test fun widgetLayoutUsesOnlyRemoteViewsClasses() {
        val file = listOf("src/main/res/layout/widget_lessons.xml", "app/src/main/res/layout/widget_lessons.xml")
            .map(::File).first { it.exists() }
        val doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(file)
        val bad = mutableListOf<String>()
        fun walk(n: org.w3c.dom.Node) {
            if (n.nodeType == org.w3c.dom.Node.ELEMENT_NODE && n.nodeName !in allowed) bad += n.nodeName
            for (i in 0 until n.childNodes.length) walk(n.childNodes.item(i))
        }
        walk(doc.documentElement)
        assertTrue("Not allowed in RemoteViews: $bad", bad.isEmpty())
    }
}
