"use client";

import { useEffect, useState } from "react";

type CurrentTask = "UCM" | "IM Task" | "HFPLUG";

type Week =
  | "Pre"
  | "Week 1"
  | "Week 2"
  | "Week 3"
  | "Week 4"
  | "Post";

type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday";

type WorkLink = {
  id: string;
  title: string;
  url: string;
};

const CURRENT_TASKS: CurrentTask[] = [
  "UCM",
  "IM Task",
  "HFPLUG",
];

const WEEKS: Week[] = [
  "Pre",
  "Week 1",
  "Week 2",
  "Week 3",
  "Week 4",
  "Post",
];

const DAYS: Day[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

const STORAGE_KEY = "dailyWorkStudio";

type SavedData = {
  todo: string;

  onDemand: WorkLink[];
  deployment: WorkLink[];
  learnActivity: WorkLink[];

  currentTasks: Record<CurrentTask, WorkLink[]>;
  weeks: Record<Week, WorkLink[]>;
  days: Record<Day, WorkLink[]>;

  /*
   * NOTES
   */
  currentTaskNotes: Record<CurrentTask, string>;
  weekNotes: Record<Week, string>;
  dayNotes: Record<Day, string>;
};

function createEmptyData(): SavedData {
  return {
    todo: "",

    onDemand: [],
    deployment: [],
    learnActivity: [],

    currentTasks: {
      UCM: [],
      "IM Task": [],
      HFPLUG: [],
    },

    weeks: {
      "Pre": [],
      "Week 1": [],
      "Week 2": [],
      "Week 3": [],
      "Week 4": [],
      "Post": [],
    },

    days: {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
    },

    /*
     * NOTES
     */
    currentTaskNotes: {
      UCM: "",
      "IM Task": "",
      HFPLUG: "",
    },

    weekNotes: {
      "Pre": "",
      "Week 1": "",
      "Week 2": "",
      "Week 3": "",
      "Week 4": "",
      "Post": "",
    },

    dayNotes: {
      Monday: "",
      Tuesday: "",
      Wednesday: "",
      Thursday: "",
      Friday: "",
    },
  };
}

function isWindowsPath(value: string): boolean {
  return /^[A-Za-z]:[\\/]/.test(value) || /^\\\\/.test(value);
}

function isWebUrl(value: string): boolean {
  try {
    const parsed = new URL(value);

    return (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:"
    );
  } catch {
    return false;
  }
}

type EditingType =
  | "onDemand"
  | "deployment"
  | "learnActivity"
  | "currentTask"
  | "week"
  | "day";

type EditingName =
  | "On Demand"
  | "Deployment"
  | "Learn Activity"
  | CurrentTask
  | Week
  | Day;

type NotesType =
  | "currentTask"
  | "week"
  | "day";

type NotesName =
  | CurrentTask
  | Week
  | Day;

export default function DailyWorkStudioPage() {
  const [data, setData] = useState<SavedData>(
    createEmptyData()
  );

  const [selectedCurrentTask, setSelectedCurrentTask] =
    useState<CurrentTask | null>(null);

  const [selectedWeek, setSelectedWeek] =
    useState<Week | null>(null);

  const [selectedDay, setSelectedDay] =
    useState<Day | null>(null);

  const [editingType, setEditingType] =
    useState<EditingType | null>(null);

  const [editingName, setEditingName] =
    useState<EditingName | null>(null);

  const [editingLinkId, setEditingLinkId] =
    useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const [loaded, setLoaded] = useState(false);

  const [openingId, setOpeningId] =
    useState<string | null>(null);

  /*
   * TO-DO EDITOR
   */
  const [editingTodo, setEditingTodo] =
    useState(false);

  const [todoDraft, setTodoDraft] =
    useState("");

  /*
   * NOTES EDITOR
   */
  const [editingNotes, setEditingNotes] =
    useState(false);

  const [editingNotesType, setEditingNotesType] =
    useState<NotesType | null>(null);

  const [editingNotesName, setEditingNotesName] =
    useState<NotesName | null>(null);

  const [notesDraft, setNotesDraft] =
    useState("");

  /*
   * LOAD DATA
   */
  useEffect(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        if (parsed) {
          const emptyData = createEmptyData();

          /*
           * TO-DO
           */
          if (typeof parsed.todo === "string") {
            emptyData.todo = parsed.todo;
          }

          /*
           * ON DEMAND
           */
          if (Array.isArray(parsed.onDemand)) {
            emptyData.onDemand = parsed.onDemand;
          }

          /*
           * DEPLOYMENT
           */
          if (Array.isArray(parsed.deployment)) {
            emptyData.deployment = parsed.deployment;
          }

          /*
           * LEARN ACTIVITY
           */
          if (Array.isArray(parsed.learnActivity)) {
            emptyData.learnActivity =
              parsed.learnActivity;
          }

          /*
           * CURRENT TASK
           */
          if (parsed.currentTasks) {
            CURRENT_TASKS.forEach((task) => {
              if (
                Array.isArray(
                  parsed.currentTasks[task]
                )
              ) {
                emptyData.currentTasks[task] =
                  parsed.currentTasks[task];
              }
            });
          }

          /*
           * WEEK
           */
          if (parsed.weeks) {
            WEEKS.forEach((week) => {
              if (
                Array.isArray(
                  parsed.weeks[week]
                )
              ) {
                emptyData.weeks[week] =
                  parsed.weeks[week];
              }
            });
          }

          /*
           * DAY
           */
          if (parsed.days) {
            DAYS.forEach((day) => {
              if (
                Array.isArray(
                  parsed.days[day]
                )
              ) {
                emptyData.days[day] =
                  parsed.days[day];
              }
            });
          }

          /*
           * CURRENT TASK NOTES
           *
           * This is new.
           *
           * If old localStorage data does not
           * contain notes, the notes simply
           * remain empty.
           */
          if (parsed.currentTaskNotes) {
            CURRENT_TASKS.forEach((task) => {
              if (
                typeof parsed.currentTaskNotes[task] ===
                "string"
              ) {
                emptyData.currentTaskNotes[task] =
                  parsed.currentTaskNotes[task];
              }
            });
          }

          /*
           * WEEK NOTES
           */
          if (parsed.weekNotes) {
            WEEKS.forEach((week) => {
              if (
                typeof parsed.weekNotes[week] ===
                "string"
              ) {
                emptyData.weekNotes[week] =
                  parsed.weekNotes[week];
              }
            });
          }

          /*
           * DAY NOTES
           */
          if (parsed.dayNotes) {
            DAYS.forEach((day) => {
              if (
                typeof parsed.dayNotes[day] ===
                "string"
              ) {
                emptyData.dayNotes[day] =
                  parsed.dayNotes[day];
              }
            });
          }

          setData(emptyData);
        }
      }
    } catch (error) {
      console.error(
        "Could not load Daily Work Studio:",
        error
      );
    } finally {
      setLoaded(true);
    }
  }, []);

  /*
   * SAVE DATA
   */
  useEffect(() => {
    if (!loaded) {
      return;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );
  }, [data, loaded]);

  /*
   * TO-DO
   */
  function openTodoEditor() {
    setTodoDraft(data.todo);
    setEditingTodo(true);
  }

  function saveTodo() {
    setData((current) => ({
      ...current,
      todo: todoDraft.trim(),
    }));

    setEditingTodo(false);
  }

  function closeTodoEditor() {
    setEditingTodo(false);
    setTodoDraft("");
  }

  /*
   * NOTES
   */
  function getNotesValue(
    type: NotesType,
    name: NotesName
  ): string {
    if (type === "currentTask") {
      return data.currentTaskNotes[
        name as CurrentTask
      ];
    }

    if (type === "week") {
      return data.weekNotes[
        name as Week
      ];
    }

    return data.dayNotes[
      name as Day
    ];
  }

  function openNotesEditor(
    type: NotesType,
    name: NotesName
  ) {
    setEditingNotesType(type);
    setEditingNotesName(name);
    setNotesDraft(
      getNotesValue(type, name)
    );
    setEditingNotes(true);
  }

  function saveNotes() {
    if (
      !editingNotesType ||
      !editingNotesName
    ) {
      return;
    }

    const cleanNotes =
      notesDraft.trim();

    setData((current) => {
      /*
       * CURRENT TASK NOTES
       */
      if (
        editingNotesType ===
        "currentTask"
      ) {
        const task =
          editingNotesName as CurrentTask;

        return {
          ...current,
          currentTaskNotes: {
            ...current.currentTaskNotes,
            [task]: cleanNotes,
          },
        };
      }

      /*
       * WEEK NOTES
       */
      if (
        editingNotesType === "week"
      ) {
        const week =
          editingNotesName as Week;

        return {
          ...current,
          weekNotes: {
            ...current.weekNotes,
            [week]: cleanNotes,
          },
        };
      }

      /*
       * DAY NOTES
       */
      const day =
        editingNotesName as Day;

      return {
        ...current,
        dayNotes: {
          ...current.dayNotes,
          [day]: cleanNotes,
        },
      };
    });

    closeNotesEditor();
  }

  function closeNotesEditor() {
    setEditingNotes(false);
    setEditingNotesType(null);
    setEditingNotesName(null);
    setNotesDraft("");
  }

  /*
   * ADD LINK
   */
  function openAddLink(
    type: EditingType,
    name: EditingName
  ) {
    setEditingType(type);
    setEditingName(name);
    setEditingLinkId(null);
    setTitle("");
    setUrl("");
  }

  /*
   * EDIT LINK
   */
  function openEditLink(
    type: EditingType,
    name: EditingName,
    link: WorkLink
  ) {
    setEditingType(type);
    setEditingName(name);
    setEditingLinkId(link.id);
    setTitle(link.title);
    setUrl(link.url);
  }

  /*
   * CLOSE LINK EDITOR
   */
  function closeEditor() {
    setEditingType(null);
    setEditingName(null);
    setEditingLinkId(null);
    setTitle("");
    setUrl("");
  }

  /*
   * SAVE LINK
   */
  function saveLink() {
    if (!editingType || !editingName) {
      return;
    }

    const cleanTitle = title.trim();
    const cleanUrl = url.trim();

    if (!cleanTitle) {
      alert("Please enter a title.");
      return;
    }

    if (!cleanUrl) {
      alert(
        "Please enter a URL or Windows Explorer path."
      );
      return;
    }

    const validWindowsPath =
      isWindowsPath(cleanUrl);

    const validWebUrl =
      isWebUrl(cleanUrl);

    if (
      !validWindowsPath &&
      !validWebUrl
    ) {
      alert(
        "Please enter a valid web URL or Windows Explorer path."
      );
      return;
    }

    const newLink: WorkLink = {
      id:
        "link-" +
        Date.now() +
        "-" +
        Math.random()
          .toString(36)
          .slice(2),

      title: cleanTitle,
      url: cleanUrl,
    };

    setData((current) => {
      /*
       * ON DEMAND
       */
      if (editingType === "onDemand") {
        return {
          ...current,

          onDemand: editingLinkId
            ? current.onDemand.map(
                (link) =>
                  link.id === editingLinkId
                    ? {
                        ...link,
                        title: cleanTitle,
                        url: cleanUrl,
                      }
                    : link
              )
            : [
                ...current.onDemand,
                newLink,
              ],
        };
      }

      /*
       * DEPLOYMENT
       */
      if (editingType === "deployment") {
        return {
          ...current,

          deployment: editingLinkId
            ? current.deployment.map(
                (link) =>
                  link.id === editingLinkId
                    ? {
                        ...link,
                        title: cleanTitle,
                        url: cleanUrl,
                      }
                    : link
              )
            : [
                ...current.deployment,
                newLink,
              ],
        };
      }

      /*
       * LEARN ACTIVITY
       */
      if (
        editingType ===
        "learnActivity"
      ) {
        return {
          ...current,

          learnActivity: editingLinkId
            ? current.learnActivity.map(
                (link) =>
                  link.id === editingLinkId
                    ? {
                        ...link,
                        title: cleanTitle,
                        url: cleanUrl,
                      }
                    : link
              )
            : [
                ...current.learnActivity,
                newLink,
              ],
        };
      }

      /*
       * CURRENT TASK
       */
      if (
        editingType === "currentTask"
      ) {
        const task =
          editingName as CurrentTask;

        const links =
          current.currentTasks[task];

        return {
          ...current,

          currentTasks: {
            ...current.currentTasks,

            [task]: editingLinkId
              ? links.map(
                  (link) =>
                    link.id ===
                    editingLinkId
                      ? {
                          ...link,
                          title:
                            cleanTitle,
                          url:
                            cleanUrl,
                        }
                      : link
                )
              : [
                  ...links,
                  newLink,
                ],
          },
        };
      }

      /*
       * WEEK
       */
      if (editingType === "week") {
        const week =
          editingName as Week;

        const links =
          current.weeks[week];

        return {
          ...current,

          weeks: {
            ...current.weeks,

            [week]: editingLinkId
              ? links.map(
                  (link) =>
                    link.id ===
                    editingLinkId
                      ? {
                          ...link,
                          title:
                            cleanTitle,
                          url:
                            cleanUrl,
                        }
                      : link
                )
              : [
                  ...links,
                  newLink,
                ],
          },
        };
      }

      /*
       * DAY
       */
      const day =
        editingName as Day;

      const links =
        current.days[day];

      return {
        ...current,

        days: {
          ...current.days,

          [day]: editingLinkId
            ? links.map(
                (link) =>
                  link.id ===
                  editingLinkId
                    ? {
                        ...link,
                        title:
                          cleanTitle,
                        url:
                          cleanUrl,
                      }
                    : link
              )
            : [
                ...links,
                newLink,
              ],
        },
      };
    });

    closeEditor();
  }

  /*
   * OPEN LINK
   */
  async function openLink(link: WorkLink) {
    const value = link.url.trim();

    if (!value) {
      return;
    }

    /*
     * WINDOWS PATH
     */
    if (isWindowsPath(value)) {
      setOpeningId(link.id);

      try {
        const response =
          await fetch("/api/explore", {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              path: value,
            }),
          });

        const result =
          await response.json();

        if (!response.ok) {
          alert(
            result.error ||
              "Could not open Windows Explorer."
          );
        }
      } catch (error) {
        console.error(
          "Explorer request failed:",
          error
        );

        alert(
          "Could not connect to the local Explorer API."
        );
      } finally {
        setOpeningId(null);
      }

      return;
    }

    /*
     * WEB URL
     */
    if (isWebUrl(value)) {
      window.open(
        value,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }

    alert(
      "Invalid URL or Windows path."
    );
  }

  /*
   * DELETE LINK
   */
  function deleteLink(
    type: EditingType,
    name: EditingName,
    linkId: string
  ) {
    if (
      !window.confirm(
        "Delete this link?"
      )
    ) {
      return;
    }

    setData((current) => {
      /*
       * ON DEMAND
       */
      if (type === "onDemand") {
        return {
          ...current,

          onDemand:
            current.onDemand.filter(
              (link) =>
                link.id !== linkId
            ),
        };
      }

      /*
       * DEPLOYMENT
       */
      if (type === "deployment") {
        return {
          ...current,

          deployment:
            current.deployment.filter(
              (link) =>
                link.id !== linkId
            ),
        };
      }

      /*
       * LEARN ACTIVITY
       */
      if (
        type === "learnActivity"
      ) {
        return {
          ...current,

          learnActivity:
            current.learnActivity.filter(
              (link) =>
                link.id !== linkId
            ),
        };
      }

      /*
       * CURRENT TASK
       */
      if (
        type === "currentTask"
      ) {
        const task =
          name as CurrentTask;

        return {
          ...current,

          currentTasks: {
            ...current.currentTasks,

            [task]:
              current.currentTasks[
                task
              ].filter(
                (link) =>
                  link.id !== linkId
              ),
          },
        };
      }

      /*
       * WEEK
       */
      if (type === "week") {
        const week =
          name as Week;

        return {
          ...current,

          weeks: {
            ...current.weeks,

            [week]:
              current.weeks[
                week
              ].filter(
                (link) =>
                  link.id !== linkId
              ),
          },
        };
      }

      /*
       * DAY
       */
      const day =
        name as Day;

      return {
        ...current,

        days: {
          ...current.days,

          [day]:
            current.days[
              day
            ].filter(
              (link) =>
                link.id !== linkId
            ),
        },
      };
    });
  }

  /*
   * RENDER LINKS
   */
  function renderLinks(
    type: EditingType,
    name: EditingName,
    links: WorkLink[]
  ) {
    return (
      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link.id}
            className="rounded-lg border bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <button
                type="button"
                onClick={() =>
                  openLink(link)
                }
                disabled={
                  openingId === link.id
                }
                className="flex-1 break-words text-left font-medium text-blue-600 hover:underline disabled:cursor-wait disabled:opacity-50"
              >
                {openingId === link.id
                  ? "Opening..."
                  : `${link.title} ↗`}
              </button>

              <div className="flex shrink-0 gap-3 text-sm">
                <button
                  type="button"
                  onClick={() =>
                    openEditLink(
                      type,
                      name,
                      link
                    )
                  }
                  className="text-gray-500 hover:text-gray-900"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() =>
                    deleteLink(
                      type,
                      name,
                      link.id
                    )
                  }
                  className="text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            openAddLink(
              type,
              name
            )
          }
          className="w-full rounded-lg border border-dashed px-4 py-3 text-sm font-medium text-gray-500 hover:border-gray-400 hover:bg-gray-50 hover:text-gray-900"
        >
          + Add Link
        </button>
      </div>
    );
  }

  /*
   * RENDER NOTES
   *
   * Notes are separate from links.
   *
   * This is why:
   *
   * UCM
   *   Notes
   *   UCM Design ↗
   *
   * and the To-Do stays completely separate.
   */
  function renderNotes(
    type: NotesType,
    name: NotesName
  ) {
    const notes =
      getNotesValue(type, name);

    return (
      <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-lg font-bold text-gray-900">
            Notes
          </h4>

          <button
            type="button"
            onClick={() =>
              openNotesEditor(
                type,
                name
              )
            }
            className="text-sm text-gray-500 hover:text-gray-900"
          >
            Edit
          </button>
        </div>

        <p className="whitespace-pre-wrap text-gray-600">
          {notes.trim()
            ? notes
            : "No notes yet."}
        </p>
      </div>
    );
  }

  const currentTaskLinks =
    selectedCurrentTask
      ? data.currentTasks[
          selectedCurrentTask
        ]
      : [];

  const weekLinks =
    selectedWeek
      ? data.weeks[selectedWeek]
      : [];

  const dayLinks =
    selectedDay
      ? data.days[selectedDay]
      : [];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-8">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Daily Work Studio
          </h1>

          <p className="mt-2 text-gray-600">
            Organize your work by on-demand,
            current task, sprint week, and weekday.
          </p>
        </div>

        {/* TO-DO */}
        <section className="mb-8">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                To-Do
              </h2>

              <button
                type="button"
                onClick={openTodoEditor}
                className="text-sm text-gray-500 hover:text-gray-900"
              >
                Edit
              </button>
            </div>

            <p className="whitespace-pre-wrap text-gray-600">
              {data.todo.trim()
                ? data.todo
                : "No notes yet."}
            </p>
          </div>
        </section>

        {/* =====================================================
            ROW 1
            SPRINT WEEK | WORK DAY
            ===================================================== */}

        <section className="mb-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* SPRINT WEEK */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Sprint Week
              </h2>

              <div className="flex flex-wrap gap-2">
                {WEEKS.map(
                  (week) => (
                    <button
                      key={week}
                      type="button"
                      onClick={() =>
                        setSelectedWeek(
                          selectedWeek ===
                            week
                            ? null
                            : week
                        )
                      }
                      className={
                        selectedWeek ===
                        week
                          ? "rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white"
                          : "rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                      }
                    >
                      {week}
                    </button>
                  )
                )}
              </div>

              {selectedWeek && (
                <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900">
                      {selectedWeek}
                    </h3>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedWeek(
                          null
                        )
                      }
                      className="text-sm text-gray-500 hover:text-gray-900"
                    >
                      Back
                    </button>
                  </div>

                  {/* WEEK NOTES */}
                  {renderNotes(
                    "week",
                    selectedWeek
                  )}

                  {/* WEEK LINKS */}
                  {renderLinks(
                    "week",
                    selectedWeek,
                    weekLinks
                  )}
                </div>
              )}
            </div>

            {/* WORK DAY */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Work Day
              </h2>

              <div className="flex flex-wrap gap-2">
                {DAYS.map(
                  (day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setSelectedDay(
                          selectedDay ===
                            day
                            ? null
                            : day
                        )
                      }
                      className={
                        selectedDay ===
                        day
                          ? "rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white"
                          : "rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                      }
                    >
                      {day}
                    </button>
                  )
                )}
              </div>

              {selectedDay && (
                <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900">
                      {selectedDay}
                    </h3>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedDay(
                          null
                        )
                      }
                      className="text-sm text-gray-500 hover:text-gray-900"
                    >
                      Back
                    </button>
                  </div>

                  {/* DAY NOTES */}
                  {renderNotes(
                    "day",
                    selectedDay
                  )}

                  {/* DAY LINKS */}
                  {renderLinks(
                    "day",
                    selectedDay,
                    dayLinks
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* =====================================================
            ROW 2
            ON DEMAND | CURRENT TASK
            ===================================================== */}

        <section className="mb-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* ON DEMAND */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                On Demand
              </h2>

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                {renderLinks(
                  "onDemand",
                  "On Demand",
                  data.onDemand
                )}
              </div>
            </div>

            {/* CURRENT TASK */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Current Task
              </h2>

              <div className="flex flex-wrap gap-2">
                {CURRENT_TASKS.map(
                  (task) => (
                    <button
                      key={task}
                      type="button"
                      onClick={() =>
                        setSelectedCurrentTask(
                          selectedCurrentTask ===
                            task
                            ? null
                            : task
                        )
                      }
                      className={
                        selectedCurrentTask ===
                        task
                          ? "rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white"
                          : "rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                      }
                    >
                      {task}
                    </button>
                  )
                )}
              </div>

              {selectedCurrentTask && (
                <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900">
                      {selectedCurrentTask}
                    </h3>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCurrentTask(
                          null
                        )
                      }
                      className="text-sm text-gray-500 hover:text-gray-900"
                    >
                      Back
                    </button>
                  </div>

                  {/* CURRENT TASK NOTES */}
                  {renderNotes(
                    "currentTask",
                    selectedCurrentTask
                  )}

                  {/* CURRENT TASK LINKS */}
                  {renderLinks(
                    "currentTask",
                    selectedCurrentTask,
                    currentTaskLinks
                  )}
                </div>
              )}
            </div>
          </div>
        </section>


        {/* =====================================================
            ROW 3
            DEPLOYMENT | LEARN ACTIVITY
            ===================================================== */}

        <section>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* DEPLOYMENT */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Deployment
              </h2>

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                {renderLinks(
                  "deployment",
                  "Deployment",
                  data.deployment
                )}
              </div>
            </div>

            {/* LEARN ACTIVITY */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Learn Activity
              </h2>

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                {renderLinks(
                  "learnActivity",
                  "Learn Activity",
                  data.learnActivity
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =====================================================
          TO-DO EDITOR
          ===================================================== */}

      {editingTodo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Edit To-Do
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Daily Work Studio
                </p>
              </div>

              <button
                type="button"
                onClick={closeTodoEditor}
                className="text-2xl text-gray-400 hover:text-gray-900"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="px-6 py-6">
              <textarea
                value={todoDraft}
                onChange={(event) =>
                  setTodoDraft(
                    event.target.value
                  )
                }
                placeholder="Enter your To-Do notes..."
                rows={8}
                className="w-full resize-y rounded-lg border px-3 py-2 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                autoFocus
              />

              <div className="mt-5 flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={closeTodoEditor}
                  className="rounded-lg border px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={saveTodo}
                  className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          NOTES EDITOR
          ===================================================== */}

      {editingNotes &&
        editingNotesType &&
        editingNotesName && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

              <div className="flex items-center justify-between border-b px-6 py-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Edit Notes
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {editingNotesName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeNotesEditor}
                  className="text-2xl text-gray-400 hover:text-gray-900"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="px-6 py-6">
                <textarea
                  value={notesDraft}
                  onChange={(event) =>
                    setNotesDraft(
                      event.target.value
                    )
                  }
                  placeholder={`Enter your ${editingNotesName} notes...`}
                  rows={8}
                  className="w-full resize-y rounded-lg border px-3 py-2 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                  autoFocus
                />

                <div className="mt-5 flex justify-end gap-3 border-t pt-5">
                  <button
                    type="button"
                    onClick={closeNotesEditor}
                    className="rounded-lg border px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={saveNotes}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* =====================================================
          LINK EDITOR
          ===================================================== */}

      {editingType &&
        editingName && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

              <div className="flex items-center justify-between border-b px-6 py-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingLinkId
                      ? "Edit Link"
                      : "Add Link"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {editingName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEditor}
                  className="text-2xl text-gray-400 hover:text-gray-900"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="space-y-5 px-6 py-6">

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Link Title
                  </label>

                  <input
                    type="text"
                    value={title}
                    onChange={(event) =>
                      setTitle(
                        event.target.value
                      )
                    }
                    placeholder="Enter a title"
                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    URL or Windows Path
                  </label>

                  <input
                    type="text"
                    value={url}
                    onChange={(event) =>
                      setUrl(
                        event.target.value
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key ===
                        "Enter"
                      ) {
                        saveLink();
                      }
                    }}
                    placeholder={
                      "https://... or C:\\Users\\... or \\\\server\\..."
                    }
                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Web URL, local Windows path,
                    or network path.
                  </p>
                </div>

                <div className="flex justify-end gap-3 border-t pt-5">
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="rounded-lg border px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={saveLink}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
                  >
                    {editingLinkId
                      ? "Save Changes"
                      : "Add Link"}
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}
    </main>
  );
}