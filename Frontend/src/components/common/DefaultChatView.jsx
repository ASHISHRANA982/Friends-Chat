import React from 'react'
import './style/defaultChatView.css'

const DefaultChatView = ({ name }) => {

   const hour = new Date().getHours()

  const greeting =
    hour >= 5 && hour < 12
      ? 'Good Morning'
      : hour >= 12 && hour < 17
      ? 'Good Afternoon'
      : hour >= 17 && hour < 21
      ? 'Good Evening'
      : 'Happy late night'


  return (
    <main id='mainDefaultChatView'>

      <section className="defaultChatViewSection">
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg>

        <div>
          <p className='defaultChatText1'>{greeting} {name}</p>
          <p className='defaultChatText2'>select a friend from the list to start chatting</p>
        </div>

  

          <div className='defaultChatLine'>
            <span></span>
            <p></p>
            <span></span>
          </div>

      </section>

    </main>
  )
}

export default DefaultChatView