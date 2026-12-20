const sendSound = new Audio("/sounds/message-send.wav");
const receiveSound = new Audio("/sounds/message-receive.wav");

sendSound.volume = 0.4;
receiveSound.volume = 0.5;

export const playSendSound = () => {
    sendSound.currentTime = 0;
    sendSound.play().catch((error) => {
        console.log("Send sound could not play:", error);
    });
};

export const playReceiveSound = () => {
    receiveSound.currentTime = 0;
    receiveSound.play().catch((error) => {
        console.log("Receive sound could not play:", error);
    });
};


