import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Tutorial from './pages/Tutorial'
import VerbConjugation from './pages/VerbConjugation'
import Vocabulary from './pages/Vocabulary'
import Grammar from './pages/Grammar'
import Conversation from './pages/Conversation'
import Progress from './pages/Progress'
import { UserProgressProvider } from './contexts/UserProgressContext'

function App() {
  return (
    <UserProgressProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/tutorial" element={<Tutorial />} />
              <Route path="/verbs" element={<VerbConjugation />} />
              <Route path="/vocabulary" element={<Vocabulary />} />
              <Route path="/grammar" element={<Grammar />} />
              <Route path="/conversation" element={<Conversation />} />
              <Route path="/progress" element={<Progress />} />
            </Routes>
          </main>
        </div>
      </Router>
    </UserProgressProvider>
  )
}

export default App 