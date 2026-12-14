
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:8080/api/students'

function App() {
  const [page, setPage] = useState('home')
  const [students, setStudents] = useState([])
  const [success, setSuccess] = useState(false)
  const [homeName, setHomeName] = useState('')
  const [homeEmail, setHomeEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    regno: '',
    dept: 'IT',
    phone: '',
    year: '1st Year',
    section: 'A'
  })

  // Load students from MySQL through backend
  useEffect(() => {
    fetch(API_URL)
      .then(response => {
        if (!response.ok) throw new Error('Failed to load students')
        return response.json()
      })
      .then(data => setStudents(data))
      .catch(error => {
        console.error(error)
        alert('Unable to load students. Check backend connection.')
      })
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const startEnrollment = () => {
    if (!homeName.trim() || !homeEmail.trim()) {
      alert('Please enter your name and email')
      return
    }

    setForm({
      ...form,
      name: homeName.trim(),
      email: homeEmail.trim()
    })

    setPage('enroll')
  }

  // Save student in MySQL
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!/^\d{8}$/.test(form.regno)) {
      alert('Register Number must contain exactly 8 digits')
      return
    }

    if (!/^\d{10}$/.test(form.phone)) {
      alert('Phone Number must contain exactly 10 digits')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Unable to save student')
      }

      const savedStudent = await response.json()

      setStudents(previous => [...previous, savedStudent])
      setSuccess(true)

      setTimeout(() => {
        setSuccess(false)
        setPage('home')
        setHomeName('')
        setHomeEmail('')
        setForm({
          name: '',
          email: '',
          regno: '',
          dept: 'IT',
          phone: '',
          year: '1st Year',
          section: 'A'
        })
      }, 2500)

    } catch (error) {
      console.error(error)
      alert('Student could not be saved. ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Student Management System</h1>
          <p>Student Enrollment Portal</p>
        </div>
        <button className="home-btn" onClick={() => setPage('home')}>
          Home
        </button>
      </header>

      {page === 'home' ? (
        <main className="home-layout">
          <section className="welcome-card">
            <span className="tag">WELCOME</span>
            <h2>Start Your Journey With Us!</h2>
            <p>
              Enter your basic details below and complete
              your student enrollment.
            </p>

            <div className="home-fields">
              <label>Student Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={homeName}
                onChange={(e) => setHomeName(e.target.value)}
              />

              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email address"
                value={homeEmail}
                onChange={(e) => setHomeEmail(e.target.value)}
              />

              <button className="enroll-btn" onClick={startEnrollment}>
                Enroll Now →
              </button>
            </div>
          </section>

          <section className="students-panel">
            <h2>Enrolled Students</h2>
            <p className="total">
              Total Students: {students.length}
            </p>

            {students.length === 0 ? (
              <div className="empty">
                <p>No students enrolled yet.</p>
                <span>Enrolled student details will appear here.</span>
              </div>
            ) : (
              students.map((student) => (
                <div className="student-card" key={student.id}>
                  <h3>{student.name}</h3>
                  <p>✉ {student.email}</p>
                  <p>Registration No: {student.regno}</p>
                  <p>Department: {student.dept}</p>
                </div>
              ))
            )}
          </section>
        </main>
      ) : (
        <section className="enroll-container">
          <div className="form-heading">
            <span className="tag">STUDENT REGISTRATION</span>
            <h2>Complete Your Enrollment</h2>
            <p>Fill in all the required information below.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label>Student Name</label>
                <input value={form.name} readOnly />
              </div>

              <div className="field">
                <label>Email Address</label>
                <input value={form.email} readOnly />
              </div>

              <div className="field">
                <label>Register Number (8 Digits)</label>
                <input
                  name="regno"
                  type="text"
                  placeholder="Enter 8 digit register number"
                  value={form.regno}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 8)
                    setForm({ ...form, regno: value })
                  }}
                  inputMode="numeric"
                  required
                  pattern="[0-9]{8}"
                  title="Enter exactly 8 digits"
                  maxLength={8}
                />
              </div>

              <div className="field">
                <label>Department</label>
                <select name="dept" value={form.dept} onChange={handleChange}>
                  <option value="IT">Information Technology</option>
                  <option value="CSE">Computer Science</option>
                  <option value="ECE">Electronics</option>
                  <option value="EEE">Electrical</option>
                  <option value="MECH">Mechanical</option>
                </select>
              </div>

              <div className="field">
                <label>Phone Number</label>
                <input
                  name="phone"
                  type="tel"
                  placeholder="Enter 10 digit phone number"
                  value={form.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10)
                    setForm({ ...form, phone: value })
                  }}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  inputMode="numeric"
                  required
                />
              </div>

              <div className="field">
                <label>Year of Study</label>
                <select name="year" value={form.year} onChange={handleChange}>
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                </select>
              </div>

              <div className="field">
                <label>Section</label>
                <select name="section" value={form.section} onChange={handleChange}>
                  <option>A1</option>
                  <option>A2</option>
                  <option>A3</option>
                  <option>A4
                  </option>
                </select>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Saving...' : 'Submit Details'}
            </button>

            {success && (
              <div className="success-message">
                <span>✓</span>
                Successfully completed your details!
              </div>
            )}

            <button
              type="button"
              className="back-btn"
              onClick={() => setPage('home')}
            >
              ← Back to Home
            </button>
          </form>
        </section>
      )}
    </div>
  )
}

export default App
