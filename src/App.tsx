import { useEffect, useRef, useState } from "react";
import { createWorker } from 'tesseract.js';

function App() {

  const [chosenImage, setChosenImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [extractedText, setExtractedText] = useState<string>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function runOCR(imageUrl: any) {
    try {
        setLoading(true);
        const worker = await createWorker('eng');
        const { data: { text } } = await worker.recognize(imageUrl);
        await worker.terminate();
        setExtractedText(text);
    } catch (e) {
        console.log("error run ocr: ", e);
    } finally {
      setLoading(false);
    }
  }

  function handleImageChange(e: any) {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setChosenImage(file);
      
      // Create a temporary URL for the file
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  }

  function removeImage() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    // 2. Clear React state
    setPreviewUrl("");
    setChosenImage(null);
    setExtractedText("");

    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="p-4 w-screen h-screen">
      <div className="mx-auto w-full md:w-2/3 lg:w-1/4 border border-1-primary p-4 mt-10 rounded-xl">
        <div className="text-3xl text-primary font-medium">Run OCR on Labels</div>
        <div className="text-xl text-primary font-regular mt-4">Choose an image</div>
        <div className="flex items-center gap-3">
          <input ref={fileInputRef} className="file-input mt-2" type="file" onChange={handleImageChange} />
          <button onClick={() => removeImage()} className="btn btn-ghost">Remove image</button>
        </div>
        {
          previewUrl && (
            <div className="w-full flex flex-col gap-4">
              <div className="w-[300px] mt-6 flex flex-col gap-4">
                <img src={previewUrl} alt="Preview" width="100%" />
              </div>
              <button 
                onClick={() => {
                  runOCR(chosenImage);
                  setLoading(!loading);
                }} 
                className="btn btn-primary">{loading ? "Loading..." : "Run OCR"}</button>
            </div>
          )
        }
      </div>
      <div className="mx-auto w-full md:w-2/3 lg:w-1/4 border border-1-primary p-4 mt-10 rounded-xl">
        <div className="text-3xl text-primary font-medium">Extracted Text</div>
        {
          previewUrl && extractedText && 
          <div className="text-xl font-medium text-white mt-3">{extractedText}</div>
        }
      </div>
    </div>
  )
}

export default App
