import { useState, useEffect } from "react"

function App() {
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem("timeTrackerProjects")
    return saved ? JSON.parse(saved) : []
  })
  const [newProject, setNewProject] = useState("")
  const [activeTimer, setActiveTimer] = useState(null)
  const [time, setTime] = useState(0)
  const [manualTime, setManualTime] = useState({ hours: "", minutes: "" })

  useEffect(() => {
    localStorage.setItem("timeTrackerProjects", JSON.stringify(projects))
  }, [projects])

  useEffect(() => {
    let interval
    if (activeTimer !== null) {
      interval = setInterval(() => {
        setTime((prevTime) => prevTime + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [activeTimer])

  const addProject = (e) => {
    e.preventDefault()
    if (!newProject.trim()) return
    setProjects([
      ...projects,
      {
        id: Date.now(),
        name: newProject,
        totalTime: 0,
        isRunning: false
      }
    ])
    setNewProject("")
  }

  const toggleTimer = (projectId) => {
    if (activeTimer === projectId) {
      // Stop timer
      setProjects(
        projects.map((project) =>
          project.id === projectId
            ? { ...project, totalTime: project.totalTime + time }
            : project
        )
      )
      setActiveTimer(null)
      setTime(0)
    } else {
      // Start timer
      if (activeTimer !== null) {
        // Stop current timer first
        setProjects(
          projects.map((project) =>
            project.id === activeTimer
              ? { ...project, totalTime: project.totalTime + time }
              : project
          )
        )
      }
      setActiveTimer(projectId)
      setTime(0)
    }
  }

  const addTime = (projectId, seconds) => {
    setProjects(
      projects.map((project) =>
        project.id === projectId
          ? { ...project, totalTime: project.totalTime + seconds }
          : project
      )
    )
  }

  const handleManualTimeSubmit = (projectId, e) => {
    e.preventDefault()
    const hours = parseInt(manualTime.hours) || 0
    const minutes = parseInt(manualTime.minutes) || 0
    const totalSeconds = hours * 3600 + minutes * 60

    if (totalSeconds > 0) {
      addTime(projectId, totalSeconds)
      setManualTime({ hours: "", minutes: "" })
    }
  }

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const deleteProject = (projectId) => {
    if (activeTimer === projectId) {
      setActiveTimer(null)
      setTime(0)
    }
    setProjects(projects.filter((project) => project.id !== projectId))
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-center mb-8">
        Freelance Time Tracker
      </h1>

      <form onSubmit={addProject} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={newProject}
            onChange={(e) => setNewProject(e.target.value)}
            placeholder="Enter project name"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Add Project
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {projects.map((project) => (
          <div key={project.id} className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{project.name}</h2>
                  <p className="text-gray-600">
                    Total time:{" "}
                    {formatTime(
                      project.totalTime +
                        (activeTimer === project.id ? time : 0)
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleTimer(project.id)}
                    className={`px-4 py-2 rounded-lg ${
                      activeTimer === project.id
                        ? "bg-red-500 hover:bg-red-600 text-white"
                        : "bg-green-500 hover:bg-green-600 text-white"
                    }`}
                  >
                    {activeTimer === project.id ? "Stop" : "Start"}
                  </button>
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => addTime(project.id, 1800)} // 30 minutes
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    +30m
                  </button>
                  <button
                    onClick={() => addTime(project.id, 3600)} // 1 hour
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    +1h
                  </button>
                </div>

                <form
                  onSubmit={(e) => handleManualTimeSubmit(project.id, e)}
                  className="flex items-center gap-2"
                >
                  <input
                    type="number"
                    min="0"
                    placeholder="Hours"
                    value={manualTime.hours}
                    onChange={(e) =>
                      setManualTime((prev) => ({
                        ...prev,
                        hours: e.target.value
                      }))
                    }
                    className="w-20 px-2 py-1 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span>h</span>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="Minutes"
                    value={manualTime.minutes}
                    onChange={(e) =>
                      setManualTime((prev) => ({
                        ...prev,
                        minutes: e.target.value
                      }))
                    }
                    className="w-20 px-2 py-1 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span>m</span>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Add Time
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
