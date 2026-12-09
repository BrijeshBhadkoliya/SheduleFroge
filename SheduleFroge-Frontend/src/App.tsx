import { useState } from 'react'
import { Authentication } from './component/Authentication/Authentication'
import { Dashboard } from './component/Master/DashBoard/dashboard'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './App.css'

function App() {

  return (
    <>
     <BrowserRouter>
     <Routes>
      <Route path='/' element={< Authentication />} />
      <Route path='/master/dashborad' element={< Dashboard />} />
     </Routes>
     </BrowserRouter>
    </>
  )
}

export default App
