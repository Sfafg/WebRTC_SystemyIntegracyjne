const remoteVideo = document.getElementById("remote");
const shareButton = document.getElementById("share");

const canShare = !!navigator.mediaDevices?.getDisplayMedia;
const ROOM = "webrtc-test-sint";
const HOST_ID = `${ROOM}-host`;
const VIEWER_ID = `${ROOM}-viewer`;

const peer = new Peer(canShare ? HOST_ID : VIEWER_ID);

shareButton.hidden = !canShare;
shareButton.disabled = true;
peer.on("open", () => {
	shareButton.disabled = false;
});

peer.on("call", (call) => {
	call.answer();

	call.on("stream", (stream) => {
		remoteVideo.srcObject = stream;
		remoteVideo.play().catch(() => {});
	});
});

shareButton.onclick = async () => {
	const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
	peer.call(VIEWER_ID, stream);
};
