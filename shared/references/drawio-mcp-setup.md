# draw.io MCP setup (optional)

The draw.io MCP (`@drawio/mcp`, the official server from the draw.io makers) lets an agent write
and read back single pages of a `.drawio` file. It is optional: without it you write the whole XML
file yourself. Do these steps once per run, before building.

## 1. Is it already installed?

If tools named `set_page`, `get_page` and `list_pages` are available to you (they may carry a
prefix such as `mcp__drawio__`), the MCP is installed. Skip the rest of this file and build.

If a `drawio` server entry already exists in the agent's config but those tools are missing, do
not add another entry: tell the user to restart the agent or check that entry, then continue
without the MCP.

## 2. Is Node.js available?

Run `npx --version`. If it fails, tell the user the MCP needs Node.js, and continue without the
MCP.

## 3. Ask once

Ask the user, in these words:

> The draw.io MCP isn't set up in this agent. Add it now? It changes your agent settings and
> takes effect after a restart; I'll draw this diagram without it either way.

If they decline, continue without the MCP and do not ask again this run.

## 4. Add it (only after a yes)

Use the command for the agent you are running in. `@latest` makes `npx` fetch the newest version
every time the server starts, which is what "install the latest" means for an npx-run server.

| Agent | Command |
|---|---|
| Claude Code | `claude mcp add --scope user drawio -- npx -y @drawio/mcp@latest` |
| Codex | `codex mcp add drawio -- npx -y @drawio/mcp@latest` |
| OpenCode | `opencode mcp add drawio --global -- npx -y @drawio/mcp@latest` (if the flags differ in this version, `opencode mcp add --help` shows them) |

Codex fallback (if the command fails): add this to `~/.codex/config.toml`:

```toml
[mcp_servers.drawio]
command = "npx"
args = ["-y", "@drawio/mcp@latest"]
```

Any other agent: show the user this generic stdio entry and ask them to add it in their agent's
MCP settings: command `npx`, arguments `-y` and `@drawio/mcp@latest`.

### Editing a config file by hand

Prefer the commands above. Only edit a config file yourself when no command works:

- Read the file first. Add only the `drawio` entry; keep every other key, server and comment.
- Follow the shape the file already uses for its other servers.
- If the file has comments or formatting you cannot keep, or it does not parse, do not write it:
  show the user the entry to paste instead.

## 5. Continue without it

A newly added MCP server only loads after the agent restarts, so you cannot use it in this run.
Carry on and write the XML file directly (see `build-and-verify.md`). In your final report, tell
the user to restart the agent so the MCP loads next time.

Never use the MCP's `open_drawio_xml` for the final file: it drops the explicit connection points
the rules require. Use `set_page` on a skeleton file instead.
