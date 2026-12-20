import React, { useState, useEffect, useRef } from 'react'
import './style/chatView.css'
import { IoArrowBack, IoSend } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import { connectWebSocket, sendMessage, disconnect } from '../../services/WebSocketConfig/connectWebSocket';
import { useDispatch, useSelector } from 'react-redux';
import { getConversations, clearConversation, removeMessage, addMessage } from '../../api-calls/chart/messageSlice';
import { toast } from "sonner";
import { MdBlock, MdDeleteOutline, MdDriveFileRenameOutline } from "react-icons/md";
import { toastStyles } from "../../components/common/toastStyles";
import nameToHexColor from '../colorGenerate';
import { getInitials } from '../colorGenerate';
import DeleteAllChat from './DeleteAllChat';
import BlockUser from './BlockedUser';
import { useMessagePress } from './useMessagePress';
import DeleteSingleMessage from './DeleteSingleMessage';
import { playSendSound, playReceiveSound } from '../../services/soundService';
import {
  MdVolumeUp,
  MdVolumeOff
} from "react-icons/md";


export default function ChatView({ selectedContact, setSelectedContact, setShowContact }) {


  const [text, setText] = useState("");
  const dispatch = useDispatch();


  const { success } = useSelector((state) => state.profileSlice)
  const { loading, conversations, error } = useSelector((state) => state.messageSlice);

  const { blockAndConnectedLoading } = useSelector(state => state.friendsSlice);


  const messages = conversations || [];
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);


  const [showPopUp, setShowPopUp] = useState(false);
  const [showAllDeletePopup, setShowAllDeletePopup] = useState(false);
  const [blockPopup, setBlockPopup] = useState(false);



  useEffect(() => {
    dispatch(clearConversation())

    if (!selectedContact || !success?.data?.id)
      return;

    dispatch(getConversations({
      friendId: selectedContact.Fid
    }))
  }, [selectedContact, success, dispatch])


  useEffect(() => {
    if (error) {
      if (error.errors) {
        Object.values(error.errors).forEach((message) => {
          toast.error(message, {
            style: toastStyles.error
          })
        })
      }
      toast.error(error.message || "Failed To Load Conversations",
        {
          style: toastStyles.error
        }
      )
      dispatch(clearConversation());
    }
  }, [error, dispatch])

  useEffect(() => {

    connectWebSocket(
      (message) => {
        dispatch(addMessage(message));
        if (message.senderId !== success?.data?.id && !muteRef.current) {
          playReceiveSound()
        }
      },
      (event) => {
        dispatch(removeMessage(event.messageId));
      }
    );

    return () => {
      disconnect();
    };

  }, [dispatch]);

  const handleSend = () => {

    if (!selectedContact || !text.trim()) return;

    if (selectedContact.status === "BLOCKED") {
      toast.error("You cannot send messages to a blocked user",
        {
          style: toastStyles.error
        }
      );
      return;
    }

    sendMessage(
      selectedContact.Fid,
      text
    );

    if (!mute) {
      setTimeout(() => {
        playSendSound();
      }, 1000)
    }

    setText("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.focus();
    }

  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const chatBodyRef = useRef(null);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  const handleChange = (e) => {
    setText(e.target.value);

    e.target.style.height = "auto";

    e.target.style.height = e.target.scrollHeight + "px";
  };

  const footerRef = useRef(null);

  const handleFocus = () => {
    setTimeout(() => {
      footerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, 300);
  };


  useEffect(() => {

    if (!window.visualViewport || window.innerWidth > 768) return;

    const handleVisualViewportChange = () => {
      if (chatContainerRef.current) {
        chatContainerRef.current.style.height = `${window.visualViewport.height}px`;


        chatContainerRef.current.style.transform = `translateY(${window.visualViewport.offsetTop}px)`;


        const chatBody = chatContainerRef.current.querySelector('.chat-body');
        if (chatBody) {
          chatBody.scrollTop = chatBody.scrollHeight;
        }
      }
    };


    const preventWindowBounce = (e) => {

      if (!e.target.closest('.chat-body')) {
        e.preventDefault();
      }
    };

    window.visualViewport.addEventListener('resize', handleVisualViewportChange);
    window.visualViewport.addEventListener('scroll', handleVisualViewportChange);
    document.body.addEventListener('touchmove', preventWindowBounce, { passive: false });


    handleVisualViewportChange();

    return () => {
      window.visualViewport.removeEventListener('resize', handleVisualViewportChange);
      window.visualViewport.removeEventListener('scroll', handleVisualViewportChange);
      document.body.removeEventListener('touchmove', preventWindowBounce);
    };
  }, []);


  function handleAllDelete() {
    setShowAllDeletePopup(true);
  }

  function handleBlock() {
    setBlockPopup(true);
  }

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [activeBubbleKey, setActiveBubbleKey] = useState(null);


  useEffect(() => {
    setActiveBubbleKey(null);
  }, [selectedContact]);

  const currentUserId = success?.data?.id;


  const pressHandlers = useMessagePress((msg) => {

    const isOwnMessage = msg.senderId === currentUserId;
    if (!isOwnMessage) return;

    setSelectedMessage(msg);
    setActiveBubbleKey(msg.id ?? msg.messageId ?? msg);


  });

  const [mute, setMute] = useState(() => {
    const saved = localStorage.getItem("messageSound");
    return saved === "true";
  });

  let handleMuteUnmute = () => {
    const newStatus = !mute;
    setMute(newStatus);
    localStorage.setItem("messageSound", newStatus);
  }
  const muteRef = useRef(mute);
  useEffect(() => {
    muteRef.current = mute;
  }, [mute]);

  return (

    <>

      {
        blockAndConnectedLoading || loading &&
        (
          <div className="loader-container-c">
            <div className="loader-c"></div>
          </div>
        )
      }

      <div ref={chatContainerRef} className="chat-container">

        <header className='chat-header'>

          <div className='header-sub'>

            <button className='back-btn' onClick={() => { setSelectedContact(null); setShowContact(true) }}><IoArrowBack size={22} /></button>

            {
              selectedContact &&
              (
                <div className='chat-sub-div' key={selectedContact.id}>

                  {

                    selectedContact.profileImage ?
                      <img className='chat-image' src={selectedContact.profileImage} /> :
                      <span
                        style={{
                          height: '50px',
                          width: '50px',
                          minWidth: '50px',
                          borderRadius: '50%',
                          backgroundColor: nameToHexColor(selectedContact.name),
                          fontSize: '20px',
                          color: 'white',
                          display: 'inline-flex',
                          justifyContent: 'center',
                          alignItems: 'center'
                        }}
                      >
                        {getInitials(selectedContact.name)}
                      </span>
                  }

                  <div className='chat-upper-details'>
                    <p className='p1'>{selectedContact.contactName}</p>
                    <p className='p2'>{selectedContact.profileTag || selectedContact.phoneNo}</p>
                  </div>

                </div>
              )}
          </div>

          {/* <div className='chat-icon' onClick={() => setShowPopUp(prev => !prev)}>
            <BsThreeDotsVertical size={22} />
            {
              showPopUp && (
                <div className='show-chat-popup'>

                  <button disabled={true} className='btn-1'><span><MdDriveFileRenameOutline size={21} /></span>Edit</button>

                  <button onClick={handleBlock} className="btn-2" >
                    <span className="block-icon">
                      <MdBlock size={21} />
                    </span>
                    {selectedContact.status === "CONNECTED" ? "Block" : "Unblock"}
                  </button>

                  <button
                    onClick={handleAllDelete}
                    className='btn-3'><span><MdDeleteOutline size={21} /></span> Delete All
                  </button>

                  <button className="btn-4" onClick={() => handleMuteUnmute(!mute)} >
                    {mute ? (
                      <>
                        <span  className='mute'><FaVolumeMute size={21} /></span> Unmute
                      </>
                    ) : (
                      <>
                       <span  className='unmute'><FaVolumeUp size={21} /></span>  Mute
                      </>
                    )}
                  </button>

                </div>
              )
            }
            {
              messages.length > 0 && showAllDeletePopup && (
                <DeleteAllChat
                  friendId={selectedContact?.Fid}
                  friendName={selectedContact?.name}
                  onClose={() => setShowAllDeletePopup(false)}
                />

              )
            }
            {
              blockPopup && (
                <BlockUser
                  selectedContact={selectedContact}
                  setSelectedContact={setSelectedContact}
                  onClose={() => setBlockPopup(false)}
                />
              )
            }
          </div> */}

          <div className="chat-icon" onClick={() => setShowPopUp(prev => !prev)}>
            <BsThreeDotsVertical size={22} />

            {showPopUp && (
              <div className="show-chat-popup" onClick={(e) => e.stopPropagation()}>

                <button disabled={true} className="btn-1">
                  <span><MdDriveFileRenameOutline size={20} /></span>
                  Edit
                </button>

                <button className="btn-4" onClick={handleMuteUnmute}>
                  {mute ? (
                    <>
                      <span className="mute"><MdVolumeOff size={20} /></span>
                      Unmute
                    </>
                  ) : (
                    <>
                      <span className="unmute"><MdVolumeUp size={20} /></span>
                      Mute
                    </>
                  )}
                </button>

                <div className="popup-divider" />


                <button onClick={handleBlock} className="btn-2">
                  <span className="block-icon">
                    <MdBlock size={20} />
                  </span>
                  {selectedContact.status === "CONNECTED" ? "Block" : "Unblock"}
                </button>

                <button onClick={handleAllDelete} className="btn-3">
                  <span><MdDeleteOutline size={20} /></span>
                  Delete All
                </button>

              </div>
            )}

            {messages.length > 0 && showAllDeletePopup && (
              <DeleteAllChat
                friendId={selectedContact?.Fid}
                friendName={selectedContact?.name}
                onClose={() => setShowAllDeletePopup(false)}
              />
            )}

            {blockPopup && (
              <BlockUser
                selectedContact={selectedContact}
                setSelectedContact={setSelectedContact}
                onClose={() => setBlockPopup(false)}
              />
            )}
          </div>


        </header>


        <main className="chat-body" ref={chatBodyRef}>

          {messages.map((msg, index) => {

            const currentDate = new Date(msg.localDateTime).toLocaleDateString();

            const previousDate =
              index > 0
                ? new Date(messages[index - 1].localDateTime).toLocaleDateString()
                : null;

            const isNewDate = currentDate !== previousDate;
            const isMe = msg.senderId === success?.data?.id;
            const messageKey = msg.id ?? index;
            const isSelectedSenderBubble = isMe && activeBubbleKey === messageKey;


            return (
              <React.Fragment key={msg.id || index}>

                {isNewDate && (
                  <div className="chat-date">
                    {new Date(msg.localDateTime).toLocaleDateString([], {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                )}

                <div

                  className={`message-wrapper ${isMe ? "sent" : "received"
                    }`}
                  {...(isMe ? pressHandlers(msg) : {})}
                >
                  <div onClick={() => {
                    if (!isMe) return;
                    setActiveBubbleKey((prev) => (prev === messageKey ? null : messageKey));
                  }}
                    className={`message-bubble ${isSelectedSenderBubble ? "selected-sent" : ""}`}

                  >

                    <div>

                      <p className="message-content">
                        {msg.content}
                      </p>

                      <span className="message-time">
                        {new Date(msg.localDateTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>

                    </div>

                  </div>
                </div>


              </React.Fragment>
            );
          })}

          {selectedMessage && selectedMessage.senderId === currentUserId && (
            <DeleteSingleMessage
              message={selectedMessage}
              onClose={() => {
                setSelectedMessage(null);
                setActiveBubbleKey(null);
              }}

            />
          )}

        </main>


        <footer ref={footerRef} className="chat-footer">

          <div className="chat-input-div">

            <textarea
              ref={inputRef}
              onFocus={handleFocus}
              onKeyDown={handleKeyDown}
              className="chat-input"
              value={text}
              onChange={handleChange}
              placeholder={
                selectedContact?.status === "BLOCKED"
                  ? "Blocked Account" : "Type a message..."
              }
              rows={1}
              disabled={selectedContact?.status === "BLOCKED"}
            />

            <span className={`send-icon ${selectedContact?.status === "BLOCKED"
              ? "disabled"
              : ""
              }`}
              onClick={handleSend}>
              <IoSend size={24} />
            </span>

          </div>

        </footer>

      </div>
    </>

  )
}



