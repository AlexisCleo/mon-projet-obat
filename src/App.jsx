import React, { useState, useEffect } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, TouchSensor, MouseSensor } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- BASE DE DONNÉES MÉTIER (ELECTRICITÉ & DOMOTIQUE) ---
const ARTICLES_DB = [
  // Appareillage
  { label: "Prise de courant 16A + T (Celiane blanc)", price: 18.50, unit: 'u' },
  { label: "Prise RJ45 Cat 6A blindée", price: 32.00, unit: 'u' },
  { label: "Interrupteur simple allumage", price: 16.00, unit: 'u' },
  { label: "Interrupteur Va-et-Vient", price: 19.50, unit: 'u' },
  { label: "Poussoir lumineux", price: 24.00, unit: 'u' },
  { label: "Sortie de câble 32A (Plaque cuisson)", price: 28.00, unit: 'u' },
  { label: "Boîte d'encastrement 1 poste (profondeur 40)", price: 1.80, unit: 'u' },

  // Tableau & Protection
  { label: "Tableau électrique 13 modules (1 rangée)", price: 45.00, unit: 'u' },
  { label: "Tableau électrique 26 modules (2 rangées)", price: 85.00, unit: 'u' },
  { label: "Disjoncteur 10A (Eclairage)", price: 12.50, unit: 'u' },
  { label: "Disjoncteur 16A (Prises)", price: 12.50, unit: 'u' },
  { label: "Disjoncteur 20A (Spécialisé)", price: 14.00, unit: 'u' },
  { label: "Disjoncteur 32A (Cuisson)", price: 18.00, unit: 'u' },
  { label: "Interrupteur Différentiel 40A Type AC", price: 65.00, unit: 'u' },
  { label: "Interrupteur Différentiel 40A Type A", price: 72.00, unit: 'u' },
  { label: "Contacteur Jour/Nuit 25A", price: 45.00, unit: 'u' },

  // Câblage
  { label: "Câble RO2V 3G1.5", price: 0.90, unit: 'ml' },
  { label: "Câble RO2V 3G2.5", price: 1.40, unit: 'ml' },
  { label: "Gaine ICTA diam 20mm", price: 0.60, unit: 'ml' },
  { label: "Tirage de ligne complet (Gaine+Fils)", price: 45.00, unit: 'h' },

  // Domotique
  { label: "Module volet roulant connecté (Zigbee)", price: 55.00, unit: 'u' },
  { label: "Micro-module éclairage connecté", price: 49.00, unit: 'u' },
  { label: "Thermostat connecté intelligent", price: 180.00, unit: 'u' },
  { label: "Pack démarrage logement connecté", price: 150.00, unit: 'ens' },
  { label: "Caméra IP Extérieure Wifi", price: 120.00, unit: 'u' },
  { label: "Détecteur de fumée connecté", price: 65.00, unit: 'u' }
];

// --- COMPOSANT UI: CHAMP INTELLIGENT ---
const SmartInput = ({ value, onChange, isSection, placeholder }) => {
  if (isSection) {
    return (
      <input
        type="text"
        value={value}
        onChange={onChange}
        className="w-full border-none bg-transparent focus:ring-0 font-bold text-indigo-900 uppercase text-sm placeholder-indigo-300"
        placeholder={placeholder || "TITRE DE SECTION"}
      />
    );
  }

  return (
    <div>
      <input
        type="text"
        list={value && value.length >= 3 ? "elec-db" : undefined}
        value={value}
        onChange={onChange}
        className="w-full border-none bg-transparent focus:ring-0 font-medium text-slate-700 placeholder-slate-400"
        placeholder={placeholder}
        autoComplete="off"
      />
    </div>
  );
};

// --- COMPOSANT SORTABLE LINE (Mobile & Desktop) ---
const SortableLine = ({ line, index, updateLine, removeLine, toggleLineType, mode }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: line.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.8 : 1,
  };

  if (mode === 'mobile') {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`bg-white rounded-2xl shadow-sm border p-5 transition-all ${line.type === 'section' ? 'border-orange-100 bg-orange-50/30' : 'border-slate-100'} ${isDragging ? 'shadow-xl ring-2 ring-indigo-500 rotate-1' : ''}`}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            {/* Drag Handle Mobile */}
            <div {...attributes} {...listeners} className="touch-none p-2 -ml-2 text-slate-300 hover:text-indigo-600 cursor-grab active:cursor-grabbing">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
                <path fillRule="evenodd" d="M10 3a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM10 8.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM11.5 15.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" clipRule="evenodd" />
              </svg>
            </div>

            <button
              onClick={() => toggleLineType(line.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${line.type === 'section' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}
            >
              {line.type === 'section' ? "Section" : "Ouvrage"}
            </button>
          </div>
          <button onClick={() => removeLine(line.id)} className="text-slate-300 hover:text-red-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M16.5 4.478v.227a48.816 48.816 0 013.878.512.75.75 0 11-.49 1.478l-.56 12.285a.75.75 0 01-.75.746h-9a.75.75 0 01-.75-.746L7.612 6.695a48.8 48.8 0 01-3.878-.512.75.75 0 11.49-1.478 48.818 48.818 0 013.878-.512v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 013.369 0c1.603.051 2.815 1.387 2.815 2.951zm-6.136-1.452a51.196 51.196 0 013.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 00-6 0v-.113c0-.794.609-1.428 1.364-1.452zm-.355 5.945a.75.75 0 10-1.5.058l.347 9a.75.75 0 101.499-.058l-.346-9zm5.48.058a.75.75 0 10-1.498-.058l-.347 9a.75.75 0 001.5.058l.345-9z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <SmartInput
            value={line.designation}
            onChange={(e) => updateLine(line.id, 'designation', e.target.value)}
            isSection={line.type === 'section'}
            placeholder={line.type === 'section' ? "Titre de la section" : "Désignation de l'ouvrage"}
          />
        </div>

        {line.type === 'item' && (
          <>
            <div className="mb-3">
              <input
                type="text"
                value={line.description}
                onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                className="w-full border-b border-slate-200 bg-transparent py-1 text-sm text-slate-600 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
                placeholder="Description optionnelle..."
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Qté</label>
                <input
                  type="number"
                  value={line.quantite}
                  onChange={(e) => updateLine(line.id, 'quantite', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-center font-bold focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Unité</label>
                <select
                  value={line.unite}
                  onChange={(e) => updateLine(line.id, 'unite', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-1 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                >
                  <option value="u">u</option>
                  <option value="h">h</option>
                  <option value="m">m</option>
                  <option value="m2">m²</option>
                  <option value="m3">m³</option>
                  <option value="ml">ml</option>
                  <option value="ens">ens</option>
                  <option value="fft">fft</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Prix €</label>
                <input
                  type="number"
                  value={line.prixUnitaire}
                  onChange={(e) => updateLine(line.id, 'prixUnitaire', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-right font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Desktop View
  return (
    <tr ref={setNodeRef} style={style} className={`group transition-colors ${line.type === 'section' ? 'bg-orange-50/30 hover:bg-orange-50/60' : 'hover:bg-slate-50'} ${isDragging ? 'bg-indigo-50' : ''}`}>
      <td className="px-4 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          {/* Drag Handle Desktop */}
          <button {...attributes} {...listeners} className="text-slate-300 hover:text-indigo-600 cursor-grab active:cursor-grabbing touch-none">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M10 3a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM10 8.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM11.5 15.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            onClick={() => toggleLineType(line.id)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${line.type === 'section' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400 hover:bg-indigo-100 hover:text-indigo-600'}`}
          >
            {line.type === 'section' ? "S" : index + 1}
          </button>
        </div>
      </td>
      <td className="px-4 py-4">
        <SmartInput
          value={line.designation}
          onChange={(e) => updateLine(line.id, 'designation', e.target.value)}
          isSection={line.type === 'section'}
          placeholder={line.type === 'section' ? "Titre de section" : "Désignation..."}
        />
      </td>
      <td className="px-4 py-4">
        {line.type === 'item' && (
          <input
            type="text"
            value={line.description}
            onChange={(e) => updateLine(line.id, 'description', e.target.value)}
            className="w-full border-none bg-transparent focus:ring-0 text-slate-500 placeholder-slate-300"
            placeholder="Ajouter une description..."
          />
        )}
      </td>
      <td className="px-2 py-4">
        {line.type === 'item' && (
          <input
            type="number"
            value={line.quantite}
            onChange={(e) => updateLine(line.id, 'quantite', e.target.value)}
            className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 rounded-lg px-2 py-2 text-center font-bold text-slate-700 transition-all"
          />
        )}
      </td>
      <td className="px-2 py-4">
        {line.type === 'item' && (
          <select
            value={line.unite}
            onChange={(e) => updateLine(line.id, 'unite', e.target.value)}
            className="w-full bg-transparent border-none focus:ring-0 text-slate-500 text-xs font-medium cursor-pointer"
          >
            <option value="u">Unité</option>
            <option value="h">Heures</option>
            <option value="m">Mètres</option>
            <option value="m2">m²</option>
            <option value="m3">m³</option>
            <option value="ml">ml</option>
            <option value="ens">Ens.</option>
            <option value="kg">kg</option>
            <option value="t">Tonnes</option>
            <option value="l">Litres</option>
            <option value="fft">Forfait</option>
          </select>
        )}
      </td>
      <td className="px-4 py-4">
        {line.type === 'item' && (
          <div className="relative group/price">
            <input
              type="number"
              value={line.prixUnitaire}
              onChange={(e) => updateLine(line.id, 'prixUnitaire', e.target.value)}
              className="w-full bg-transparent border-b border-transparent group-hover/price:border-slate-200 focus:border-indigo-500 focus:ring-0 px-2 py-1 text-right font-mono font-medium text-slate-700 pr-6"
            />
            <span className="absolute right-0 top-1.5 text-xs text-slate-400 pointer-events-none">€</span>
          </div>
        )}
      </td>
      <td className="px-2 py-4 text-center">
        <button
          onClick={() => removeLine(line.id)}
          className="text-slate-300 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50 opacity-0 group-hover:opacity-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd" d="M16.5 4.478v.227a48.816 48.816 0 013.878.512.75.75 0 11-.49 1.478l-.56 12.285a.75.75 0 01-.75.746h-9a.75.75 0 01-.75-.746L7.612 6.695a48.8 48.8 0 01-3.878-.512.75.75 0 11.49-1.478 48.818 48.818 0 013.878-.512v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 013.369 0c1.603.051 2.815 1.387 2.815 2.951zm-6.136-1.452a51.196 51.196 0 013.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 00-6 0v-.113c0-.794.609-1.428 1.364-1.452zm-.355 5.945a.75.75 0 10-1.5.058l.347 9a.75.75 0 101.499-.058l-.346-9zm5.48.058a.75.75 0 10-1.498-.058l-.347 9a.75.75 0 001.5.058l.345-9z" clipRule="evenodd" />
          </svg>
        </button>
      </td>
    </tr>
  );
};

export default function App() {
  // --- ETATS GLOBAUX ---
  const [mode, setMode] = useState('home');
  const [step, setStep] = useState(1);
  const [libsLoaded, setLibsLoaded] = useState(false);
  const [status, setStatus] = useState('');

  // Etats Scan
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Etats Données (Devis)
  const [clientInfo, setClientInfo] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    address: ''
  });

  const [lines, setLines] = useState([]);

  // --- 1. CHARGEMENT DES LIBRAIRIES EXTERNES (OCR & EXCEL) ---
  useEffect(() => {
    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
        const script = document.createElement('script');
        script.src = src; script.async = true;
        script.onload = resolve; script.onerror = reject;
        document.head.appendChild(script);
      });
    };
    const initLibs = async () => {
      try {
        await Promise.all([
          loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'),
          loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'),
          loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js')
        ]);
        setLibsLoaded(true);
      } catch (error) { console.error("Erreur chargement libs", error); }
    };
    initLibs();
  }, []);

  // --- 2. AUTOMATISATION DU SCAN ---
  useEffect(() => {
    if (mode === 'scan' && image && step === 1 && libsLoaded && !isProcessing) {
      processImage();
    }
  }, [mode, image, step, libsLoaded]);

  // --- NAVIGATION ---
  const convertPdfToImage = async (file) => {
    try {
      const pdfjsLib = window.pdfjsLib;
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);

      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport: viewport }).promise;
      return canvas.toDataURL('image/png');
    } catch (error) {
      console.error("Erreur conversion PDF", error);
      alert("Impossible de lire le fichier PDF.");
      return null;
    }
  };

  const handleFileProcessing = async (file) => {
    if (file) {
      if (file.type === 'application/pdf') {
        setIsProcessing(true);
        setStatus('Conversion du PDF...');
        const imageUrl = await convertPdfToImage(file);
        if (imageUrl) {
          setImage(imageUrl);
          setImagePreview(imageUrl);
          setMode('scan');
        }
        setIsProcessing(false);
      } else {
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
        setMode('scan');
      }
    }
  };

  const startScanMode = async (e) => {
    const file = e.target.files[0];
    await handleFileProcessing(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    await handleFileProcessing(file);
  };

  const startManualMode = () => {
    setMode('manual');
    setStep(2);
    setLines([
      { id: 1, type: 'section', designation: 'Installation Électrique', description: '', unite: '', quantite: 0, prixUnitaire: 0, tva: 20 },
      { id: 2, type: 'item', designation: '', description: '', unite: 'u', quantite: 1, prixUnitaire: 0, tva: 20 }
    ]);
  };

  const resetApp = () => {
    setMode('home');
    setStep(1);
    setImage(null);
    setLines([]);
    setClientInfo({ name: '', date: new Date().toISOString().split('T')[0], address: '' });
    setIsProcessing(false);
    setProgress(0);
  };

  // --- LOGIQUE INTELLIGENTE ---
  const matchArticle = (ocrText) => {
    const lowerText = ocrText.toLowerCase();
    let bestMatch = null;
    let maxScore = 0;

    ARTICLES_DB.forEach(item => {
      const keywords = item.label.toLowerCase().split(/[\s()]+/);
      let score = 0;
      keywords.forEach(word => {
        if (word.length > 2 && lowerText.includes(word)) score++;
      });

      if (score > maxScore) {
        maxScore = score;
        bestMatch = item;
      }
    });

    if (maxScore >= 1) return bestMatch;
    return null;
  };

  const parseOCRToLines = (text) => {
    const rawLines = text.split('\n').filter(line => line.trim().length > 0);
    const parsedLines = [];
    let detectedClient = "";

    rawLines.forEach((line, index) => {
      let cleanLine = line.trim();
      const priceRegex = /(\d+[.,]\d{2})\s*€?$/;
      const digitStartRegex = /^\d/;
      const bulletRegex = /^[-•*—>]\s*/;

      if (index === 0 && !priceRegex.test(cleanLine) && !digitStartRegex.test(cleanLine) && !bulletRegex.test(cleanLine)) {
        detectedClient = cleanLine;
        return;
      }

      const contentWithoutBullet = cleanLine.replace(bulletRegex, '');
      let type = 'item';
      let quantite = 1;
      let prixUnitaire = 0;
      let designation = contentWithoutBullet;
      let unite = 'u';

      const hasDigitsAnywhere = /\d/.test(cleanLine);

      if (!priceRegex.test(cleanLine) && !digitStartRegex.test(cleanLine) && !bulletRegex.test(cleanLine) && !hasDigitsAnywhere) {
        type = 'section';
      } else {
        const priceMatch = designation.match(priceRegex);
        if (priceMatch) {
          prixUnitaire = parseFloat(priceMatch[1].replace(',', '.'));
          designation = designation.replace(priceMatch[0], '').trim();
        }
        const qtyRegexStart = /^(\d+)\s+(.*)/;
        const qtyRegexX = /^(\d+)\s*x\s+(.*)/i;
        let qtyMatch = designation.match(qtyRegexX) || designation.match(qtyRegexStart);
        if (qtyMatch) {
          quantite = parseFloat(qtyMatch[1]);
          designation = qtyMatch[2].trim();
        }

        if (prixUnitaire === 0) {
          const matchedItem = matchArticle(designation);
          if (matchedItem) {
            prixUnitaire = matchedItem.price;
            unite = matchedItem.unit;
          }
        }
      }

      parsedLines.push({
        id: Date.now() + index,
        type: type,
        designation: designation.replace(/^[:;,-]\s*/, ''),
        description: '',
        unite: unite,
        quantite: type === 'section' ? 0 : quantite,
        prixUnitaire: prixUnitaire,
        tva: 20
      });
    });

    return { client: detectedClient, lines: parsedLines };
  };

  const processImage = () => {
    if (!image || !libsLoaded) return;
    setIsProcessing(true);
    setStatus('Analyse & Pré-remplissage...');

    window.Tesseract.recognize(image, 'fra', {
      logger: m => { if (m.status === 'recognizing text') setProgress(parseInt(m.progress * 100)); }
    }).then(({ data: { text } }) => {
      const result = parseOCRToLines(text);
      setClientInfo(prev => ({ ...prev, name: result.client }));
      setLines(result.lines.length > 0 ? result.lines : []);
      setIsProcessing(false);
      setStep(2);
    }).catch(err => {
      console.error(err);
      setIsProcessing(false);
      setStatus('Erreur analyse');
    });
  };

  // --- GESTION DES DONNÉES DU TABLEAU ---
  const updateLine = (id, field, value) => {
    setLines(prevLines => prevLines.map(line => {
      if (line.id !== id) return line;

      if (field === 'designation') {
        let updatedLine = { ...line, designation: value };
        if (line.type === 'item') {
          const match = ARTICLES_DB.find(item => item.label === value);
          if (match) {
            updatedLine.prixUnitaire = match.price;
            updatedLine.unite = match.unit;
          }
        }
        return updatedLine;
      }
      return { ...line, [field]: value };
    }));
  };

  const toggleLineType = (id) => {
    setLines(lines.map(line => {
      if (line.id === id) {
        const newType = line.type === 'item' ? 'section' : 'item';
        return { ...line, type: newType, quantite: newType === 'section' ? 0 : 1 };
      }
      return line;
    }));
  };

  const addLine = (type = 'item') => {
    setLines([...lines, {
      id: Date.now(),
      type,
      designation: type === 'section' ? 'Nouvelle Section' : '',
      description: '',
      unite: 'u',
      quantite: type === 'section' ? 0 : 1,
      prixUnitaire: 0,
      tva: 20
    }]);
  };

  const removeLine = (id) => {
    setLines(lines.filter(line => line.id !== id));
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
    useSensor(TouchSensor)
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setLines((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // --- EXPORT EXCEL COMPATIBLE OBAT ---
  const exportToExcel = () => {
    if (!window.XLSX) {
      alert("Erreur: Module Excel non chargé");
      return;
    }
    const XLSX = window.XLSX;

    const headers = [
      "Type",
      "Numérotation",
      "Référence",
      "Désignation",
      "Quantité",
      "Unité",
      "Prix U. HT (en €)",
      "Remise (en %)",
      "Déboursé sec (en €)",
      "TVA (en %)"
    ];

    const data = [headers];

    if (clientInfo.name) {
      data.push([
        "Texte",
        "", "",
        `Client / Chantier : ${clientInfo.name}`,
        "", "", "", "", "", ""
      ]);
    }

    lines.forEach(line => {
      if (line.type === 'section') {
        data.push([
          "Section", "", "", line.designation, "", "", "", "", "", ""
        ]);
      } else {
        let designationComplete = line.designation;
        if (line.description && line.description.trim() !== "") {
          designationComplete += `\n${line.description}`;
        }

        data.push([
          "Ouvrage", "", "", designationComplete, line.quantite, line.unite, line.prixUnitaire, "", "", line.tva
        ]);
      }
    });

    const worksheet = XLSX.utils.aoa_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Import OBAT");

    worksheet['!cols'] = [
      { wch: 15 }, { wch: 10 }, { wch: 10 }, { wch: 50 }, { wch: 10 }, { wch: 10 }, { wch: 15 }, { wch: 10 }, { wch: 15 }, { wch: 10 }
    ];

    const safeClientName = clientInfo.name ? clientInfo.name.replace(/[^a-zA-Z0-9-_]/g, '_') : 'Client';
    const fileName = `Devis_${safeClientName}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  // --- UI ---
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">

      <datalist id="elec-db">
        {ARTICLES_DB.map((item, i) => (
          <option key={i} value={item.label}>
            {item.label} ({item.price}€)
          </option>
        ))}
      </datalist>

      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={resetApp}>
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-slate-800 leading-tight tracking-tight">Scan<span className="text-indigo-600">2</span>Obat</h1>
              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Assistant Devis IA</span>
            </div>
          </div>

          {step === 2 && (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2">
                <button onClick={() => addLine('section')} className="flex items-center px-3 py-1.5 text-sm font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg transition-all shadow-sm">
                  <span className="mr-2">📑</span> Section
                </button>
                <button onClick={() => addLine('item')} className="flex items-center px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-all shadow-sm">
                  <span className="mr-2">📦</span> Ouvrage
                </button>
              </div>
              <button onClick={exportToExcel} className="flex items-center px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5">
                <span className="mr-2">📊</span> <span className="hidden md:inline">Exporter</span><span className="md:hidden">Export</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {step === 1 && (
          <div className="max-w-4xl mx-auto mt-8 md:mt-16">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
                Chiffrez vos chantiers <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">en un éclair</span>
              </h2>
              <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
                Transformez vos notes manuscrites et photos en devis professionnels structurés.
                L'intelligence artificielle au service des artisans.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 md:gap-8 px-4">
              {/* Card Scan */}
              <div
                className={`relative group bg-white rounded-3xl p-8 border transition-all duration-300 cursor-pointer overflow-hidden
                  ${isDragging
                    ? 'border-indigo-500 shadow-2xl shadow-indigo-100 scale-[1.02]'
                    : 'border-slate-100 shadow-xl shadow-slate-200/50 hover:border-indigo-100 hover:shadow-2xl hover:shadow-indigo-100/50 hover:-translate-y-1'
                  }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                  <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M6.81 4.16c1.47-.96 3.23-1.39 4.96-1.14 2.8.4 5.09 2.62 5.61 5.41.28 1.5-.06 3.03-.88 4.35l3.84 3.84c.39.39.39 1.02 0 1.41-.39.39-1.02.39-1.41 0l-3.84-3.84c-1.32.82-2.85 1.16-4.35.88-2.79-.52-5.01-2.81-5.41-5.61-.25-1.73.18-3.49 1.14-4.96zM11.5 14c2.48 0 4.5-2.02 4.5-4.5S13.98 5 11.5 5 7 7.02 7 9.5 9.02 14 11.5 14z" /></svg>
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors duration-300">
                    <span className="text-2xl group-hover:text-white transition-colors">📸</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">Scanner une note</h3>
                  <p className="text-slate-500 mb-8 flex-grow">
                    Glissez une photo ou un PDF. Notre IA analyse et structure votre devis instantanément.
                  </p>

                  <div className="relative">
                    <button className={`w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wide transition-all duration-300 shadow-lg
                      ${isDragging
                        ? 'bg-indigo-600 text-white shadow-indigo-200'
                        : 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-600 hover:text-white hover:border-transparent hover:shadow-indigo-200'
                      }`}>
                      {isProcessing ? "Traitement en cours..." : (isDragging ? "Déposez le fichier" : "Importer un fichier")}
                    </button>
                    {!isProcessing && (
                      <input type="file" accept="image/*,application/pdf" onChange={startScanMode} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    )}
                  </div>
                </div>
              </div>

              {/* Card Manual */}
              <button
                onClick={startManualMode}
                className="relative group bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50 hover:border-emerald-100 hover:shadow-2xl hover:shadow-emerald-100/50 hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                  <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500 transition-colors duration-300">
                    <span className="text-2xl group-hover:text-white transition-colors">⚡</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">Mode Manuel</h3>
                  <p className="text-slate-500 mb-8 flex-grow">
                    Accédez directement à une grille de chiffrage vierge avec notre base de prix intégrée.
                  </p>

                  <div className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wide bg-white text-emerald-600 border border-emerald-100 group-hover:bg-emerald-500 group-hover:text-white group-hover:border-transparent shadow-lg group-hover:shadow-emerald-200 transition-all duration-300 text-center">
                    Créer un devis vierge
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {mode === 'scan' && step === 1 && (
          <div className="max-w-md mx-auto mt-20 text-center bg-white p-8 rounded-xl shadow-lg">
            {imagePreview && <img src={imagePreview} alt="Scan" className="h-40 mx-auto mb-6 rounded opacity-80" />}
            <h3 className="text-lg font-bold mb-4 animate-pulse text-blue-600">{status || "Démarrage..."}</h3>
            <div className="space-y-3">
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-sm text-slate-500">L'IA déchiffre votre écriture...</p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className={`flex flex-col gap-6 h-[calc(100vh-140px)] ${mode === 'scan' ? 'lg:flex-row' : ''}`}>

            {mode === 'scan' && (
              <div className="lg:w-1/3 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden max-h-60 lg:max-h-none">
                <div className="p-3 bg-slate-50 border-b font-medium text-sm flex justify-between">
                  <span>Document source</span>
                  <button onClick={resetApp} className="text-blue-600 hover:underline">Fermer</button>
                </div>
                <div className="flex-1 overflow-auto p-4 flex items-start justify-center bg-slate-100">
                  <img src={imagePreview} alt="Source" className="max-w-full shadow-md rounded" />
                </div>
              </div>
            )}
            <div className={`${mode === 'scan' ? 'lg:w-2/3' : 'w-full max-w-5xl mx-auto'} bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col overflow-hidden transition-all duration-500`}>
              <div className="p-8 border-b border-slate-100 bg-gradient-to-r from-slate-50/50 to-white">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <label className="text-xs font-bold text-indigo-900 uppercase tracking-wider">Client / Chantier</label>
                </div>
                <input
                  type="text"
                  value={clientInfo.name}
                  onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                  placeholder="Nom du client ou du chantier..."
                  className="w-full bg-transparent text-2xl md:text-3xl font-bold text-slate-800 placeholder-slate-300 focus:outline-none border-none p-0 mb-6"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                    <label className="flex items-center text-[10px] font-bold text-slate-400 uppercase mb-1">
                      📍 Adresse
                    </label>
                    <input
                      type="text"
                      value={clientInfo.address}
                      onChange={(e) => setClientInfo({ ...clientInfo, address: e.target.value })}
                      placeholder="Adresse du chantier..."
                      className="w-full bg-transparent outline-none text-sm font-medium text-slate-700 placeholder-slate-400"
                    />
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                    <label className="flex items-center text-[10px] font-bold text-slate-400 uppercase mb-1">
                      📅 Date
                    </label>
                    <input
                      type="date"
                      value={clientInfo.date}
                      onChange={(e) => setClientInfo({ ...clientInfo, date: e.target.value })}
                      className="w-full bg-transparent outline-none text-sm font-medium text-slate-700"
                    />
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-slate-50/50 pb-24 md:pb-0">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  {/* VUE MOBILE (CARTES) */}
                  <div className="md:hidden space-y-4 p-4">
                    <SortableContext items={lines.map(l => l.id)} strategy={verticalListSortingStrategy}>
                      {lines.map((line, index) => (
                        <SortableLine
                          key={line.id}
                          line={line}
                          index={index}
                          updateLine={updateLine}
                          removeLine={removeLine}
                          toggleLineType={toggleLineType}
                          mode="mobile"
                        />
                      ))}
                    </SortableContext>
                    {lines.length === 0 && (
                      <div className="text-center text-slate-400 py-8 italic">
                        Aucune ligne. Ajoutez-en une ci-dessous.
                      </div>
                    )}
                  </div>

                  {/* VUE DESKTOP (TABLEAU) */}
                  <table className="hidden md:table w-full text-sm text-left border-collapse">
                    <thead className="text-xs font-bold text-slate-400 uppercase bg-slate-50/80 backdrop-blur sticky top-0 z-10 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-4 w-20 text-center">#</th>
                        <th className="px-4 py-4 w-1/3">Désignation</th>
                        <th className="px-4 py-4">Description</th>
                        <th className="px-2 py-4 w-24 text-center">Qté</th>
                        <th className="px-2 py-4 w-28">Unité</th>
                        <th className="px-4 py-4 w-36 text-right">PU HT</th>
                        <th className="px-2 py-4 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      <SortableContext items={lines.map(l => l.id)} strategy={verticalListSortingStrategy}>
                        {lines.map((line, index) => (
                          <SortableLine
                            key={line.id}
                            line={line}
                            index={index}
                            updateLine={updateLine}
                            removeLine={removeLine}
                            toggleLineType={toggleLineType}
                            mode="desktop"
                          />
                        ))}
                      </SortableContext>
                    </tbody>
                  </table>
                </DndContext>
                {lines.length === 0 && (
                  <div className="hidden md:block p-8 text-center text-slate-400 italic">
                    Aucune donnée. Ajoutez des lignes manuellement ou re-scannez.
                  </div>
                )}
              </div>

              {/* ACTION BAR MOBILE */}
              <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-200 p-4 flex justify-around items-center z-30 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)] pb-8">
                <button onClick={() => addLine('section')} className="flex flex-col items-center text-orange-600 hover:text-orange-700 transition-colors">
                  <span className="text-2xl mb-1">📑</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Section</span>
                </button>
                <div className="relative -mt-12">
                  <button onClick={() => addLine('item')} className="w-16 h-16 flex items-center justify-center bg-indigo-600 text-white text-3xl rounded-2xl shadow-xl shadow-indigo-300 hover:scale-105 transition-transform">
                    +
                  </button>
                </div>
                <button onClick={exportToExcel} className="flex flex-col items-center text-indigo-600 hover:text-indigo-700 transition-colors">
                  <span className="text-2xl mb-1">📊</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Export</span>
                </button>
              </div>

              <div className="hidden md:flex bg-slate-50 border-t p-6 justify-end items-center space-x-8">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Estimé HT</p>
                  <p className="font-extrabold text-3xl text-indigo-600 tracking-tight">
                    {lines.reduce((acc, line) => acc + (line.type === 'item' ? (line.quantite * line.prixUnitaire) : 0), 0).toFixed(2)} €
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
};