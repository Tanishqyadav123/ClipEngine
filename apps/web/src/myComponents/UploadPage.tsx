import React from "react";

import Upload from "./Upload";
import { useFileContext } from "@/context/file.context";

export const UploadPage = () => {
  const { progress, status } = useFileContext();
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg">
          <div className="p-2 rounded-lg bg-indigo-600 text-white">🎬</div>
          <span>ClipEngine</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-medium border border-indigo-200 dark:border-indigo-800">
            ⚡ 120 Credits
          </span>
          <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-medium">
            U
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12 flex flex-col justify-center space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Upload Raw Video for AI Slicing
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Drop your podcast, tutorial, or webinar to automatically generate
            viral clips.
          </p>
        </div>

        <h2>Process : {progress}%</h2>
        <h2>Status : {status}</h2>
        <Upload />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Target Aspect Ratio
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                className="flex-1 py-2 px-3 text-xs font-medium rounded-lg border border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
              >
                9:16 Vertical (Shorts/Reels)
              </button>
              <button
                type="button"
                className="flex-1 py-2 px-3 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
              >
                1:1 Square
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Target Duration
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                className="flex-1 py-2 px-3 text-xs font-medium rounded-lg border border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
              >
                30 - 60 seconds
              </button>
              <button
                type="button"
                className="flex-1 py-2 px-3 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
              >
                60 - 90 seconds
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          ✨ Start AI Repurposing
        </button>
      </main>
    </div>
  );
};
