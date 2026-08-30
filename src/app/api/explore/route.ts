import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";

function isWindowsPath(value: string): boolean {
  return (
    /^[A-Za-z]:[\\/]/.test(value) ||
    /^\\\\/.test(value)
  );
}

export async function POST(
  request: NextRequest
) {
  try {
    const body = await request.json();

    const rawPath =
      typeof body.path === "string"
        ? body.path.trim()
        : "";

    console.log(
      "[Explorer API] Received:",
      rawPath
    );

    if (!rawPath) {
      return NextResponse.json(
        {
          success: false,
          error: "Path is required.",
        },
        { status: 400 }
      );
    }

    if (!isWindowsPath(rawPath)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid Windows path.",
        },
        { status: 400 }
      );
    }

    /*
     * IMPORTANT:
     *
     * Do NOT convert backslashes.
     *
     * C:\Users\...
     * stays C:\Users\...
     *
     * \\server\folder\...
     * stays \\server\folder\...
     */
    execFile(
      "explorer.exe",
      [rawPath],
      (error, stdout, stderr) => {
        if (error) {
          console.error(
            "[Explorer API] explorer.exe error:",
            error
          );
        }

        if (stdout) {
          console.log(
            "[Explorer API] stdout:",
            stdout
          );
        }

        if (stderr) {
          console.log(
            "[Explorer API] stderr:",
            stderr
          );
        }
      }
    );

    return NextResponse.json({
      success: true,
      path: rawPath,
    });
  } catch (error) {
    console.error(
      "[Explorer API] Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Failed to open Windows Explorer.",
      },
      { status: 500 }
    );
  }
}
