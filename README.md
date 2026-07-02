# Power BI MCP AI Dashboard

A full-stack AI-powered Power BI dashboard that connects to Microsoft Power BI Desktop using the Power BI Modeling MCP Server.
The application allows users to interact with Power BI semantic models using natural language, execute AI-driven operations, and visualize generated charts through a custom frontend dashboard.

The system provides:

- AI-powered interaction with Power BI Semantic Models
- Automatic chart generation
- Interactive frontend dashboard
- Backend API for processing AI requests
- Microsoft Power BI Modeling MCP integration
- Real-time graph visualization
- Support for multiple chart types

---

# Tech Stack

## Frontend

- React (Vite)
- Axios
- Recharts
- HTML5
- CSS3
- JavaScript

## Backend

- Node.js
- Express.js
- Power BI Modeling MCP
- REST API

## AI Integration

- GitHub Copilot
- Microsoft Power BI Modeling MCP Server
- Model Context Protocol (MCP)

## Data Visualization

- Power BI Desktop
- Recharts

---

# Prerequisites

Before running the project, install the following software:

- Visual Studio Code
- Node.js (Version 18 or above)
- npm
- Git
- Power BI Desktop
- GitHub Account

---

# Install Visual Studio Code

Download and install Visual Studio Code from the official website.

---

# Install Node.js

Download the latest LTS version from:

https://nodejs.org

Verify installation:

```bash
node -v
npm -v
```

---

# Clone the Repository

```bash
git clone https://github.com/AlvinCodeHub/PowerBI-MCP-.git
```

Move into the project folder:

```bash
cd PowerBI-MCP-
```

---

# Install Project Dependencies

Install all required packages:

```bash
npm install
```

If your project contains separate frontend and backend folders:

Backend

```bash
cd backend
npm install
```

Frontend

```bash
cd frontend
npm install
```

---

# Install Power BI Desktop

Download and install Microsoft Power BI Desktop.

Open any `.pbix` file before running the application.

---

# Install GitHub Copilot Extension

Inside Visual Studio Code:

1. Open Extensions
2. Search for **GitHub Copilot Chat**
3. Click Install
4. Sign in with GitHub

---

# Install Power BI Modeling MCP Extension

In VS Code Extensions search:

```
Power BI Modeling MCP Server
```

Install the Microsoft extension.

---

# Verify MCP Installation

Open GitHub Copilot Chat.

Click **Configure Tools**.

Verify that:

```
powerbi-modeling-mcp
```

appears in the available tools list.

You should see tools like:

- table_operations
- column_operations
- measure_operations
- relationship_operations
- dax_query_operations
- calendar_operations
- batch_operations

---

# Manual MCP Configuration (Optional)

If the extension is unavailable, configure the MCP server manually.

```json
{
  "powerbi-modeling-mcp": {
    "type": "stdio",
    "command": "npx",
    "args": [
      "-y",
      "@microsoft/powerbi-modeling-mcp@latest",
      "--start"
    ]
  }
}
```

---

# Start Backend

Move into backend:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Run:

```bash
npm start
```

or

```bash
npm run dev
```

Backend runs at:

```
http://localhost:5000
```

---

# Start Frontend

Open another terminal.

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run:

```bash
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

# Open Power BI Desktop

Open Power BI Desktop.

Load your desired `.pbix` file.

Keep Power BI Desktop running while using the application.

---

# Running the Application

1. Start the backend server.
2. Start the frontend application.
3. Open Power BI Desktop.
4. Open GitHub Copilot Chat.
5. Verify the MCP server is connected.
6. Enter a prompt describing the chart you want.
7. The backend processes the request.
8. Power BI generates the required visualization.
9. The frontend dashboard displays the generated graph.

---

# Example Prompts

```
Show total sales by region.
```

```
Generate a monthly sales trend chart.
```

```
Display the top 10 products by revenue.
```

```
Create a pie chart showing category distribution.
```

---

# Project Workflow

```
User Prompt
      │
      ▼
Frontend Dashboard
      │
      ▼
Backend API
      │
      ▼
Power BI Modeling MCP Server
      │
      ▼
Power BI Desktop
      │
      ▼
Generate Visualization
      │
      ▼
Return Graph
      │
      ▼
Frontend Dashboard
```

---

# Features

- AI-powered chart generation
- Power BI semantic model interaction
- Natural language query support
- Interactive dashboard
- Automatic visualization rendering
- Backend API integration
- MCP Server connectivity
- Real-time graph updates

---

# Troubleshooting

## Power BI Not Detected

- Ensure Power BI Desktop is running.
- Open a valid `.pbix` file.
- Restart Power BI Desktop.

---

## MCP Server Not Available

- Verify the extension is installed.
- Restart Visual Studio Code.
- Confirm `powerbi-modeling-mcp` appears in Configure Tools.

---

## npm Install Errors

```bash
npm cache clean --force
npm install
```

---

## Port Already in Use

Kill the running process or change the port in the backend configuration.

---

## Frontend Not Loading

Delete:

```
node_modules
package-lock.json
```

Then reinstall:

```bash
npm install
```

---



# Author

**Alvin Patrick**

GitHub:

https://github.com/AlvinCodeHub

---
