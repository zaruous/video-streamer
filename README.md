# Video Streamer

A simple Node.js application that serves video files from specified local directories, allowing users to stream them via a web browser. This project is built using Express.js and supports HTTP Range requests for efficient video streaming and seeking.

## Features

*   **Flexible Configuration**: Specify video directories using a `config.json` file or via command-line arguments.
*   **Multiple Directory Support**: Serve videos from one or more local directories.
*   **Web-based Interface**: A simple web page lists all available videos and allows playback directly in the browser.
*   **HTTP Range Requests**: Efficiently streams video content, enabling seeking and partial content delivery.
*   **Automatic Restart (Development)**: Uses `nodemon` for automatic server restarts during development.
*   **Supported Formats**: Supports common video formats like MP4, MKV, and WebM.

## Prerequisites

Before you begin, ensure you have the following installed on your system:

*   [Node.js](https://nodejs.org/en/) (LTS version recommended)
*   [npm](https://www.npmjs.com/) (Node Package Manager, usually comes with Node.js)

## Installation

1.  **Clone the repository (or create the project manually if following a guide):**
    If you're starting from scratch, navigate to your desired project directory and initialize the Node.js project:
    ```bash
    mkdir video-streamer
    cd video-streamer
    npm init -y
    ```

2.  **Install dependencies:**
    Install the required Node.js packages:
    ```bash
    npm install express
    npm install --save-dev nodemon
    ```

3.  **Create Project Files:**
    Ensure you have the `server.js` file in the root directory and an `index.html` file inside a `public` sub-directory.

## Usage

You can configure the video source directories in two ways. The server prioritizes the `config.json` file if it exists.

### Method 1: Using `config.json` (Recommended)

This is the easiest way to manage your video directories.

1.  **Create `config.json`:**
    In the root of the project (`video-streamer/`), create a file named `config.json`. You can copy `config.example.json` to get started.

2.  **Add Directory Paths:**
    Edit `config.json` to include an array of paths to your video directories.

    **`config.json` Example:**
    ```json
    {
      "videoDirectories": [
        "C:\\Users\\YourUser\\Videos\\Movies",
        "D:\\Shared\\Series",
        "/home/user/media/other"
      ]
    }
    ```
    *   **Note for Windows users:** Use double backslashes (`\\`) for paths in the JSON file.

3.  **Start the Server:**
    With `config.json` in place, you can start the server without any command-line arguments:
    ```bash
    npm run dev
    ```
    The server will automatically load the directories from the file.

### Method 2: Using Command-Line Arguments

If the `config.json` file is not found, the server will fall back to using command-line arguments.

1.  **Start the Server with Arguments:**
    Run the server using `npm run dev` followed by the paths to your video directories.
    ```bash
    npm run dev "C:\path\to\your\videos1" "D:\another\videos2"
    ```
    *   **Note for Windows users:** When paths contain spaces, ensure they are enclosed in double quotes.

### Access the Web Interface

Once the server is running, open your web browser and navigate to:

[http://localhost:3000](http://localhost:3000)

You will see a list of all video files found in the specified directories. Click on any video to start streaming.

## Supported Video Formats

The server is configured to recognize files with the following extensions:
*   `.mp4`
*   `.mkv`
*   `.webm`

If you have videos in other formats, you might need to adjust the `supportedExtensions` array in `server.js`.

## Notes

*   **Configuration Priority**: The server will always prioritize `config.json` over command-line arguments.
*   **File Naming**: If video files with the same name exist in different specified directories, the server will stream the first one it finds.
*   **Security**: This is a basic streaming server intended for local use or trusted networks. It does not include advanced security features.
*   **Error Handling**: Basic error handling is in place for directory access and file not found scenarios.
