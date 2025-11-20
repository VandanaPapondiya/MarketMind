# Business Market Analyst AI

This project is a simple web application that acts as a business market analyst. It helps users analyze the competition and market saturation for a new business idea within a 10km radius of a specified location.

## Features

- **Competitor Analysis:** Finds existing competitors for a given business type and location.
- **Market Saturation:** Determines if the market is "Highly competitive," "Moderately competitive," or has "Low competition."
- **Decision Support:** Provides a "GOOD," "AVERAGE," or "BAD" verdict on starting the business in that location.
- **Actionable Suggestions:** Offers three unique ideas or suggestions for the business based on the market analysis.

## How to Use

This project uses free APIs from OpenStreetMap, so no API key is required.

### Running the Application

Since the standard `npm install` and `npm run dev` commands may not be available in all environments, the easiest way to run this project is with a live server extension in your code editor.

**Using Visual Studio Code and the Live Server Extension:**

1. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension from the VS Code Marketplace.
2. Once installed, right-click on the `index.html` file in the file explorer.
3. Select "Open with Live Server" from the context menu.
4. Your web browser will open with the application running.

## Project Structure

- `index.html`: The main HTML file containing the structure of the web page.
- `style.css`: The stylesheet for the application.
- `main.js`: The core JavaScript file that contains all the application logic, including the OpenStreetMap API integration.
- `package.json`: Defines the project's dependencies and scripts.
- `public/`: A directory for static assets.
- `.gitignore`: Specifies which files and folders to ignore in a Git repository.
- `README.md`: This file.
