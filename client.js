const remoteVideo = document.getElementById("remote");
const shareButton = document.getElementById("share");
const socket = new WebSocket(`ws://${location.host}`);

let pc;
const pendingCandidates = [];
const send = (message) => socket.send(JSON.stringify(message));

function createPeer(stream) {
	pc = new RTCPeerConnection();

	if (stream) stream.getTracks().forEach((track) => pc.addTrack(track, stream));

	pc.ontrack = (event) => {
		remoteVideo.srcObject = event.streams[0];
		remoteVideo.play().catch(() => {});
	};

	pc.onicecandidate = (event) => {
		if (event.candidate)
			send({ type: "candidate", candidate: event.candidate });
	};
}

async function setRemote(description) {
	await pc.setRemoteDescription(description);
	while (pendingCandidates.length)
		await pc.addIceCandidate(pendingCandidates.shift());
}

async function shareScreen() {
	const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
	createPeer(stream);
	await pc.setLocalDescription(await pc.createOffer());
	send({ type: "offer", offer: pc.localDescription });
}

socket.onmessage = async (event) => {
	const message = JSON.parse(event.data);

	switch (message.type) {
		case "offer":
			createPeer();
			await setRemote(message.offer);
			await pc.setLocalDescription(await pc.createAnswer());
			send({ type: "answer", answer: pc.localDescription });
			break;

		case "answer":
			await setRemote(message.answer);
			break;

		case "candidate":
			if (pc?.remoteDescription) await pc.addIceCandidate(message.candidate);
			else pendingCandidates.push(message.candidate);
			break;
	}
};

shareButton.onclick = () => shareScreen();
