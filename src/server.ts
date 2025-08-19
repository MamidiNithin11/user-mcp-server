import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs/promises";
import path from "node:path";

const DATA_FILE = path.resolve("./src/data/users.json");


// This section of Connecting Server Said that MCP server is running...
const server = new McpServer({
  name: "firstmcp",
  version: "1.0.0",
  capabilities: {
    resources: {},
    tools: {},
    prompts: {},
  },
});
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log("MCP server is running...");
}

server.tool(
  "create-user",
  "Create a new user in the database",
// schema
  {
    name: z.string().min(3, "Name must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    address: z.string(),
    phone: z.string(),
  },
// hints it can suggest some hints to Ai
  {
    title: "Create User",
    readOnlyHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
// Handler

//  Here this Handler used for We can call the TOol with Valid parameters with async function:
  async (params) => {
    try {
      const id = await createUser(params);
      return {
        content: [{ type: "text", text: `User ${id} created successfully` }],
      };
    } catch (err) {
      console.error("Failed to save user:", err);
      return {
        content: [{ type: "text", text: "Failed to save user" }],
      };
    }
  }
);

//Make createUser async nad it can handles the users in the Data Base:
async function createUser(user: {
  name: string;
  email: string;
  address: string;
  phone: string;
}): Promise<number> {
  let users = [];

  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    users = JSON.parse(data);
  } catch {
    users = []; 
  }

//   New Id Crested Here:
  const id = users.length + 1;

// A New User Push into Database with New Id:
  users.push({ id, ...user });

  await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), "utf-8");

  return id;
}

main().catch((err) => {
  console.error("❌ Failed to start MCP server:", err);
});
