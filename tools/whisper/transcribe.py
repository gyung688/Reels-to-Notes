import sys
import json
from faster_whisper import WhisperModel

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "missing file path"}))
        sys.exit(1)

    file_path = sys.argv[1]

    # Load the model and transcribe the audio file
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, info = model.transcribe(file_path, vad_filter=True)

    text = "".join([seg.text for seg in segments]).strip()
    print(json.dumps({"text": text, "language": info.language}))

if __name__ == "__main__":
    main()