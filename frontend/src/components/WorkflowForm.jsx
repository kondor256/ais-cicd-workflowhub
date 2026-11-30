import { useState } from 'react'
import { createItem } from '../api/workflows'

function WorkflowForm({ onCreated }) {
  const [values, setValues] = useState({
    title: '',
    description: '',
    due_date: '',
  })
  const [titleError, setTitleError] = useState('')
  const [dueDateError, setDueDateError] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value })

    if (event.target.name === 'due_date') {
      setDueDateError('')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setTitleError('')
    setDueDateError('')
    setError('')

    const dueDateInput = event.currentTarget.elements.due_date

    if (dueDateInput.validity.badInput) {
      setDueDateError('Enter a complete date.')
      dueDateInput.focus()
      return
    }

    setSending(true)

    try {
      const item = await createItem({
        ...values,
        due_date: values.due_date || null,
      })
      setValues({ title: '', description: '', due_date: '' })
      onCreated(item)
    } catch (err) {
      if (err.status === 400 && err.body?.title) {
        setTitleError(err.body.title[0])
      } else {
        setError('Could not create the item. Please try again.')
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>New item</h2>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={200}
          value={values.title}
          onChange={handleChange}
          aria-invalid={titleError ? 'true' : undefined}
        />
        {titleError && <p className="error" role="alert">{titleError}</p>}
      </div>
      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={values.description}
          onChange={handleChange}
        />
      </div>
      <div className="field">
        <label htmlFor="due_date">Due date (optional)</label>
        <input
          id="due_date"
          name="due_date"
          type="date"
          value={values.due_date}
          onChange={handleChange}
          aria-invalid={dueDateError ? 'true' : undefined}
        />
        {dueDateError && (
          <p className="error" role="alert">{dueDateError}</p>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={sending}>
        {sending ? 'Adding…' : 'Add item'}
      </button>
    </form>
  )
}

export default WorkflowForm
