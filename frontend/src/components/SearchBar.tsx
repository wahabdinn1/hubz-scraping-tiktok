import { useState, type FormEvent } from 'react'

interface Props {
  placeholder?: string
  defaultValue?: string
  onSubmit: (value: string) => void
  buttonText?: string
}

export default function SearchBar({ placeholder, defaultValue = '', onSubmit, buttonText = 'Search' }: Props) {
  const [value, setValue] = useState(defaultValue)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit(value.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-center w-full max-w-xl mx-auto">
      <input
        className="nb-input flex-1 min-w-0"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit" className="nb-btn shrink-0">{buttonText}</button>
    </form>
  )
}
