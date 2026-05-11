"use client";

import { useRef, useState } from "react";
import jsPDF from "jspdf";

export default function App() {

  const [nom, setNom] = useState("");
  const [dni, setDni] = useState("");
  const [obra, setObra] = useState("");
  const [responsable, setResponsable] = useState("");
  const [seleccionats, setSeleccionats] = useState<any>({});

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  const epis = [
    "Botes de Seguretat (EN 20345) (S1)",
    "Casc (EN 397)",
    "Guants de protecció mecànica (EN 388)",
    "Guants de protecció tèrmica (EN 511)",
    "Armilla reflectant",
    "Mascareta FFP2",
    "Faixa",
    "Mono Ignífug"
  ];

  const toggleCheckbox = (epi: string, tipus: string) => {

    setSeleccionats((prev: any) => ({
      ...prev,
      [epi]: {
        ...prev[epi],
        [tipus]: !prev[epi]?.[tipus]
      }
    }));
  };

  const getCoordinates = (event: any) => {

    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();

    if (event.touches && event.touches.length > 0) {

      return {
        x: event.touches[0].clientX - rect.left,
        y: event.touches[0].clientY - rect.top
      };
    }

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  };

  const startDrawing = (event: any) => {

    event.preventDefault();

    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;

    const coords = getCoordinates(event);

    context.beginPath();
    context.moveTo(coords.x, coords.y);

    context.lineWidth = 2;
    context.lineCap = "round";
    context.strokeStyle = "black";

    isDrawing.current = true;
  };

  const draw = (event: any) => {

    event.preventDefault();

    if (!isDrawing.current) return;

    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;

    const coords = getCoordinates(event);

    context.lineTo(coords.x, coords.y);
    context.stroke();
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearSignature = () => {

    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;

    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  const generarPDF = () => {

    const pdf = new jsPDF();

    pdf.setFontSize(18);
    pdf.text("ENTREGA D'EPIs", 20, 20);

    pdf.setFontSize(12);

    pdf.text(`Treballador: ${nom}`, 20, 35);
    pdf.text(`DNI: ${dni}`, 20, 45);
    pdf.text(`Obra: ${obra}`, 20, 55);
    pdf.text(`Responsable: ${responsable}`, 20, 65);

    let y = 90;

    epis.forEach((epi) => {

      const estat = seleccionats[epi];

      if (estat?.entregat || estat?.revisat) {

        pdf.text(
          `${estat?.entregat ? "[X]" : "[ ]"} ${epi}`,
          20,
          y
        );

        y += 10;
      }
    });

    const signatureImage =
      canvasRef.current!.toDataURL("image/png");

    pdf.addImage(signatureImage, "PNG", 20, y + 10, 60, 30);

    pdf.save(`Entrega_EPI_${nom}.pdf`);
  };

  return (

    <div className="min-h-screen bg-gray-100 p-4 flex justify-center">

      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-6">

        <h1 className="text-3xl font-bold mb-6">
          Entrega Digital EPIs
        </h1>

        <div className="grid gap-4 mb-6">

          <input
            type="text"
            placeholder="Nom treballador"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            className="border rounded-xl p-3"
          />

          <input
            type="text"
            placeholder="DNI"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            className="border rounded-xl p-3"
          />

          <input
            type="text"
            placeholder="Obra"
            value={obra}
            onChange={(e) => setObra(e.target.value)}
            className="border rounded-xl p-3"
          />

          <input
            type="text"
            placeholder="Responsable"
            value={responsable}
            onChange={(e) => setResponsable(e.target.value)}
            className="border rounded-xl p-3"
          />

        </div>

        <div className="space-y-3 mb-6">

          {epis.map((epi, index) => (

            <div
              key={index}
              className="border rounded-xl p-4 flex justify-between"
            >

              <span>{epi}</span>

              <label className="flex gap-2">

                <input
                  type="checkbox"
                  checked={seleccionats[epi]?.entregat || false}
                  onChange={() => toggleCheckbox(epi, "entregat")}
                />

                Entregat

              </label>

            </div>

          ))}

        </div>

        <canvas
          ref={canvasRef}
          width={800}
          height={200}
          className="w-full border rounded-2xl bg-white mb-4"
          style={{ touchAction: "none" }}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />

        <button
          onClick={clearSignature}
          className="mb-4 text-red-600"
        >
          Esborrar firma
        </button>

        <button
          onClick={generarPDF}
          className="w-full bg-black text-white py-4 rounded-2xl"
        >
          Generar PDF
        </button>

      </div>

    </div>
  );
}