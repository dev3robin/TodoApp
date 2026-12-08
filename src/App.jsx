import React, { useEffect, useState } from 'react'
import Headers from './components/header'
import Tabs from './components/tabs'
import TodoInput from './components/todoInput'
import './App.css'
import TodoList from './components/todoList'
import { getTasks, createTask, updateTask, deleteTask } from './api'
function App() {
  const [selectedTab, setSelectedTab]=useState('Open')
  const [tasks, setTasks]=useState([])
  async function addTasks(newTask){
    try {
      const created = await createTask(newTask)
      setTasks(prev => [...prev, created])
    } catch (err) {
      console.error('Failed to add task:', err)
    }
  }
  async function deleteTasks(id){
    try {
      await deleteTask(id)
      setTasks(prev => prev.filter(task => task.id !== id))
    } catch (err) {
      console.error('Failed to delete task:', err)
    }
  }
  async function editTasks(id){
    try {
      const updated = await updateTask(id, { complete: true })
      setTasks(prev => prev.map(task => task.id === id ? updated : task))
    } catch (err) {
      console.error('Failed to update task:', err)
    }
  }
  useEffect(()=>{
    getTasks()
      .then(setTasks)
      .catch(err => console.error('Failed to load tasks:', err))
  }, [])

  return (
    <div className='App'>
      <Headers tasks={tasks}/>
      <Tabs 
        tasks={tasks}
        selectedTab={selectedTab}
        setSelectedTab={setSelectedTab}  
      />
      <TodoInput addTasks={addTasks}/>
      <TodoList 
        editTasks={editTasks}
        deleteTasks={deleteTasks} 
        tasks={tasks}
        selectedTab={selectedTab}
      />
    </div>
  )
}

export default App
