interface OpCalendarProps {
  title?: string
  text: string
}

function Example({ title, text }: OpCalendarProps) {
  return (
    <>
      <h1>{title}</h1>
      <p>{text}</p>
    </>
  )
}

export default Example
