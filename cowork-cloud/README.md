# Sabia Cowork cloud capture

The optional companion records supported connector writes in Cowork cloud sessions through the Sabia account connector. That connector also lets people look up work or review a passage with capture off.

## What the hook sends

Before enabling capture, check what the write can contain. The hook passes the tool name, **full input and full reply** to Sabia. Document text or email content in a write reaches Sabia. The service keeps identifiers such as IDs, names and links and discards the remaining content. Supported writes are matched only after success. Reads and failed operations send nothing.

## Enable or stop capture

1. In Sabia, go to **Settings → AI Tools → Claude Cowork** and enable cloud capture. The Organization must allow Tool details.
2. In Claude, go to **Customize → Connectors** and add the Sabia connector under the name **Sabia**.
3. Under **Customize → Plugins**, add the `Sabia-Partners/sabia-claude-plugin` marketplace and install **Sabia Cowork cloud capture** from it to receive marketplace updates.
4. In the connector, set **Cowork cloud capture (plugin only)** to **Always allow**. If the tool is missing after enabling capture, refresh the tool list. Cowork cannot prompt for approval while a hook runs.

Remove the companion to stop sending. Sabia stores nothing through this route while cloud capture is off or Tool details is disallowed.

## Review work in Cowork

A requested passage review sends the selected text, title, available source URL, and goal. Sabia saves the passage in your Organization. Ask “Show that review again” to read its original result, or “Choose suggestions” to send selected advice and an optional note to chat.
