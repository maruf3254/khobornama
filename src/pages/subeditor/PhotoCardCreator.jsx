import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FiUpload,
  FiImage,
  FiDownload,
  FiRefreshCw,
  FiCopy,
  FiShare2,
  FiAlertCircle,
  FiCheck,
  FiMove
} from 'react-icons/fi'

// ==========================================
// Configuration
// ==========================================

const BRAND = {
  dark: '#202020',
  bg: '#E4E1DC',
  surface: '#F8F7F4',
  accent: '#34483C',
  logo: 'https://i.imgur.com/Xkp2QhW.png'
}

const CATEGORIES = [
  'জাতীয়',
  'রাজনীতি',
  'অর্থনীতি',
  'আন্তর্জাতিক',
  'সারাদেশ',
  'খেলাধুলা',
  'ধর্ম',
  'স্বাস্থ্য',
  'ভিডিও',
  'কলাম',
  'ফিচার',
  'মতামত',
  'সাহিত্য',
  'আইন ও আদালত',
  'অন্যান্য',
  'শিক্ষা ও শিক্ষাঙ্গন',
  'বিনোদন',
  'কৃষি',
  'প্রবাস',
  'লাইফস্টাইল'
]

const FORMATS = {
  portrait: {
    label: 'Portrait',
    w: 1080,
    h: 1350,
    pad: 72,
    top: 64,
    bottom: 56,
    title: 68,
    titleLines: 4,
    captionLines: 3
  },
  square: {
    label: 'Square',
    w: 1080,
    h: 1080,
    pad: 68,
    top: 56,
    bottom: 48,
    title: 62,
    titleLines: 3,
    captionLines: 2
  },
  // Story: উপরে-নিচে সোশ্যাল অ্যাপের UI-র জন্য safe area
  story: {
    label: 'Story',
    w: 1080,
    h: 1920,
    pad: 76,
    top: 200,
    bottom: 230,
    title: 76,
    titleLines: 5,
    captionLines: 4
  },
  landscape: {
    label: 'Landscape',
    w: 1920,
    h: 1080,
    pad: 90,
    top: 72,
    bottom: 64,
    title: 70,
    titleLines: 4,
    captionLines: 3
  }
}

const LAYOUTS = { overlay: 'Overlay', editorial: 'Editorial' }

const DRAFT_KEY = 'khobornama-photo-card-draft'
// index.css-এর --font-english ও --font-bengali এর সাথে মিল রেখে
const FONT = '"Inter", "Noto Serif Bengali", serif'

const today = () =>
  new Date().toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

const emptyData = () => ({
  title: '',
  caption: '',
  category: 'জাতীয়',
  location: '',
  date: today(),
  photographer: '',
  credit: '',
  source: ''
})

const loadDraft = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY))
    // তারিখ সবসময় আজকের, পুরোনো draft থেকে নয়
    return { ...emptyData(), ...saved, date: today() }
  } catch {
    return emptyData()
  }
}

// ==========================================
// Text Helpers
// ==========================================

// বাংলা যুক্তাক্ষর ও কার যেন মাঝখানে না ভাঙে
const graphemes = text =>
  typeof Intl !== 'undefined' && Intl.Segmenter
    ? [
        ...new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(text)
      ].map(s => s.segment)
    : Array.from(text)

const wrapText = (ctx, text, maxWidth) => {
  const lines = []

  String(text || '')
    .trim()
    .split('\n')
    .forEach(paragraph => {
      let line = ''

      paragraph
        .split(/\s+/)
        .filter(Boolean)
        .forEach(word => {
          const test = line ? `${line} ${word}` : word

          if (ctx.measureText(test).width <= maxWidth) {
            line = test
            return
          }

          if (line) lines.push(line)
          line = ''

          // খুব লম্বা শব্দ (যেমন URL) ভেঙে নেওয়া
          graphemes(word).forEach(char => {
            if (line && ctx.measureText(line + char).width > maxWidth) {
              lines.push(line)
              line = ''
            }
            line += char
          })
        })

      if (line) lines.push(line)
    })

  return lines
}

const ellipsize = (ctx, text, maxWidth, force = false) => {
  if (!force && ctx.measureText(text).width <= maxWidth) return text

  const chars = graphemes(text)
  while (chars.length && ctx.measureText(`${chars.join('')}…`).width > maxWidth)
    chars.pop()

  return `${chars.join('').trimEnd()}…`
}

const clampLines = (ctx, lines, max, maxWidth) => {
  if (lines.length <= max) return { lines, cut: false }

  const visible = lines.slice(0, max)
  visible[max - 1] = ellipsize(ctx, visible[max - 1], maxWidth, true)

  return { lines: visible, cut: true }
}

// ==========================================
// Canvas Renderer (Preview ও Export একই কোড)
// ==========================================

const drawCover = (ctx, img, rect, zoom, posX, posY) => {
  const scale =
    Math.max(rect.w / img.naturalWidth, rect.h / img.naturalHeight) * zoom
  const w = img.naturalWidth * scale
  const h = img.naturalHeight * scale
  const overflowX = w - rect.w
  const overflowY = h - rect.h

  ctx.save()
  ctx.beginPath()
  ctx.rect(rect.x, rect.y, rect.w, rect.h)
  ctx.clip()
  ctx.drawImage(
    img,
    rect.x - overflowX * (posX / 100),
    rect.y - overflowY * (posY / 100),
    w,
    h
  )
  ctx.restore()

  return { overflowX, overflowY }
}

const fillBox = (ctx, x, y, w, h, color, radius = 0) => {
  ctx.fillStyle = color
  ctx.beginPath()
  if (radius && ctx.roundRect) ctx.roundRect(x, y, w, h, radius)
  else ctx.rect(x, y, w, h)
  ctx.fill()
}

const fade = (ctx, y0, y1, width, stops) => {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1)
  stops.forEach(([at, alpha]) =>
    gradient.addColorStop(at, `rgba(32,32,32,${alpha})`)
  )
  ctx.fillStyle = gradient
  ctx.fillRect(0, Math.min(y0, y1), width, Math.abs(y1 - y0))
}

const renderCard = (
  ctx,
  { data, image, logo, logoPlate, format, layout, zoom, posX, posY, titleScale }
) => {
  const f = FORMATS[format]
  const { w: W, h: H, pad } = f
  const editorial = layout === 'editorial'
  const sidePanel = editorial && format === 'landscape'
  const panelW = sidePanel ? 860 : W
  const width = panelW - pad * 2
  const ink = editorial ? BRAND.dark : '#FFFFFF'
  const muted = editorial ? 'rgba(32,32,32,0.68)' : 'rgba(255,255,255,0.82)'
  const warnings = []

  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  // ---------- 1. আগে সব লেখার মাপ নেওয়া, যাতে কিছু overlap না করে ----------
  let size = Math.round(f.title * titleScale)
  let titleLines = []
  const title = data.title.trim() || 'আপনার ছবির শিরোনাম এখানে দেখাবে'

  for (;;) {
    ctx.font = `700 ${size}px ${FONT}`
    titleLines = wrapText(ctx, title, width)
    if (titleLines.length <= f.titleLines || size <= 40) break
    size -= 2
  }

  const fittedTitle = clampLines(ctx, titleLines, f.titleLines, width)
  if (fittedTitle.cut)
    warnings.push('শিরোনাম অনেক লম্বা, কার্ডে পুরোটা ধরছে না।')

  ctx.font = `400 30px ${FONT}`
  const caption = clampLines(
    ctx,
    wrapText(ctx, data.caption, width),
    f.captionLines,
    width
  )
  if (caption.cut) warnings.push('ক্যাপশন অনেক লম্বা, কার্ডে পুরোটা ধরছে না।')

  const titleLH = size * 1.3
  const captionLH = 44
  const credits = [
    data.photographer && `ছবি: ${data.photographer}`,
    data.credit,
    data.source && `সূত্র: ${data.source}`
  ]
    .filter(Boolean)
    .join('  |  ')

  const blockHeight =
    34 + // accent line
    (data.location ? 46 : 0) +
    fittedTitle.lines.length * titleLH +
    (caption.lines.length ? 18 + caption.lines.length * captionLH : 0) +
    32 +
    40 + // divider + date row
    (credits ? 38 : 0)

  const blockTop = H - f.bottom - blockHeight

  // ---------- 2. ব্যাকগ্রাউন্ড ও ছবি ----------
  fillBox(ctx, 0, 0, W, H, BRAND.dark)

  let rect = { x: 0, y: 0, w: W, h: H }
  if (sidePanel) rect = { x: panelW, y: 0, w: W - panelW, h: H }
  else if (editorial) rect = { x: 0, y: 0, w: W, h: blockTop - 40 }

  const overflow = image
    ? drawCover(ctx, image, rect, zoom / 100, posX, posY)
    : { overflowX: 0, overflowY: 0 }

  if (editorial) {
    if (sidePanel) fillBox(ctx, 0, 0, panelW, H, BRAND.surface)
    else {
      fillBox(ctx, 0, rect.h, W, H - rect.h, BRAND.surface)
      fillBox(ctx, 0, rect.h, W, 10, BRAND.accent)
    }
  } else {
    const start = Math.max(0, blockTop - 260)
    const mid = (blockTop - start) / (H - start)
    fade(ctx, start, H, W, [
      [0, 0],
      [mid, 0.78],
      [1, 0.97]
    ])
  }

  if (!sidePanel)
    fade(ctx, 0, f.top + 230, W, [
      [0, 0.7],
      [1, 0]
    ])

  // ---------- 3. লোগো ও ক্যাটাগরি ----------
  const headerInk = sidePanel ? BRAND.dark : '#FFFFFF'

  if (logo) {
    const scale = Math.min(84 / logo.naturalHeight, 340 / logo.naturalWidth)
    const lw = logo.naturalWidth * scale
    const lh = logo.naturalHeight * scale

    if (logoPlate) fillBox(ctx, pad, f.top, lw + 32, lh + 24, BRAND.surface, 6)
    ctx.drawImage(
      logo,
      pad + (logoPlate ? 16 : 0),
      f.top + (logoPlate ? 12 : 0),
      lw,
      lh
    )
  } else {
    ctx.fillStyle = headerInk
    ctx.font = `700 46px ${FONT}`
    ctx.fillText('খবরনামা', pad, f.top + 28)
    ctx.font = `600 18px ${FONT}`
    ctx.fillText('KHOBORNAMA', pad, f.top + 68)
  }

  ctx.font = `600 28px ${FONT}`
  const badgeW = ctx.measureText(data.category).width + 44
  const badgeX = W - pad - badgeW
  fillBox(ctx, badgeX, f.top, badgeW, 54, BRAND.accent, 4)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(data.category, badgeX + 22, f.top + 29)

  // ---------- 4. লেখা (উপর থেকে নিচে সাজানো) ----------
  let y = blockTop

  fillBox(ctx, pad, y, 72, 6, editorial ? BRAND.accent : BRAND.bg)
  y += 34

  if (data.location) {
    ctx.fillStyle = editorial ? BRAND.accent : muted
    ctx.font = `600 27px ${FONT}`
    ctx.fillText(ellipsize(ctx, data.location, width), pad, y + 16)
    y += 46
  }

  ctx.fillStyle = data.title.trim() ? ink : muted
  ctx.font = `700 ${size}px ${FONT}`
  fittedTitle.lines.forEach(line => {
    ctx.fillText(line, pad, y + titleLH / 2)
    y += titleLH
  })

  if (caption.lines.length) {
    y += 18
    ctx.fillStyle = muted
    ctx.font = `400 30px ${FONT}`
    caption.lines.forEach(line => {
      ctx.fillText(line, pad, y + captionLH / 2)
      y += captionLH
    })
  }

  y += 32
  fillBox(
    ctx,
    pad,
    y - 12,
    width,
    2,
    editorial ? 'rgba(32,32,32,0.18)' : 'rgba(255,255,255,0.32)'
  )

  ctx.textAlign = 'right'
  ctx.fillStyle = editorial ? BRAND.accent : '#FFFFFF'
  ctx.font = `700 28px ${FONT}`
  ctx.fillText('খবরনামা', pad + width, y + 22)

  ctx.textAlign = 'left'
  ctx.fillStyle = muted
  ctx.font = `400 25px ${FONT}`
  ctx.fillText(ellipsize(ctx, data.date, width - 200), pad, y + 22)

  if (credits) {
    ctx.font = `400 22px ${FONT}`
    ctx.fillText(ellipsize(ctx, credits, width), pad, y + 60)
  }

  return { ...overflow, warnings }
}

// ==========================================
// UI Pieces
// (component-এর বাইরে রাখা জরুরি, না হলে টাইপ করতে গেলে focus হারায়)
// ==========================================

const inputClass =
  'w-full px-4 py-3 bg-white border border-[#202020]/10 text-sm text-[#202020] outline-none focus:border-[#34483C] focus:ring-2 focus:ring-[#34483C]/10 transition placeholder:text-[#202020]/30'

const secondaryButton =
  'flex items-center justify-center gap-2 px-4 py-3 border border-[#202020]/15 bg-[#F8F7F4] text-sm font-semibold hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition'

const Field = ({ label, count, children }) => (
  <label className='block space-y-2'>
    <span className='flex justify-between text-sm font-semibold'>
      {label}
      {count && (
        <span className='text-xs font-normal text-[#202020]/45'>{count}</span>
      )}
    </span>
    {children}
  </label>
)

const Choices = ({ label, value, onChange, options }) => (
  <div className='space-y-2'>
    <p className='text-sm font-semibold'>{label}</p>
    <div className='flex flex-wrap gap-2'>
      {options.map(([id, text]) => (
        <button
          key={id}
          type='button'
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`px-3 py-2 border text-sm font-semibold transition ${
            value === id
              ? 'border-[#34483C] bg-[#34483C] text-white'
              : 'border-[#202020]/15 bg-white'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  </div>
)

const Slider = ({ label, value, min, max, onChange }) => (
  <Field label={label} count={`${value}%`}>
    <input
      type='range'
      min={min}
      max={max}
      value={value}
      onChange={e => onChange(Number(e.target.value))}
      className='w-full accent-[#34483C]'
    />
  </Field>
)

// ==========================================
// Main Component
// ==========================================

const PhotoCardCreator = () => {
  const fileRef = useRef(null)
  const canvasRef = useRef(null)
  const dragRef = useRef(null)
  const overflowRef = useRef({ overflowX: 0, overflowY: 0 })
  const uploadId = useRef(0)
  const warningKey = useRef('')

  const [data, setData] = useState(loadDraft)
  const [image, setImage] = useState(null)
  const [fileName, setFileName] = useState('')
  const [logo, setLogo] = useState(null)
  const [logoPlate, setLogoPlate] = useState(true)
  const [fontsReady, setFontsReady] = useState(0)

  const [layout, setLayout] = useState('overlay')
  const [format, setFormat] = useState('portrait')
  const [fileType, setFileType] = useState('png')
  const [quality, setQuality] = useState(1)

  const [zoom, setZoom] = useState(100)
  const [positionX, setPositionX] = useState(50)
  const [positionY, setPositionY] = useState(50)
  const [titleScale, setTitleScale] = useState(100)

  const [busy, setBusy] = useState(false)
  const [warnings, setWarnings] = useState([])
  const [message, setMessage] = useState(null) // { type: 'error' | 'success', text }

  const fail = text => setMessage({ type: 'error', text })
  const done = text => setMessage({ type: 'success', text })

  const update = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }))
    setMessage(null)
  }

  // Draft autosave
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
    } catch {
      // storage বন্ধ থাকলে সমস্যা নেই
    }
  }, [data])

  // Official logo (CORS ব্যর্থ হলে text brand দেখাবে)
  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => setLogo(img)
    img.src = BRAND.logo
  }, [])

  // Font index.html থেকে আসে; canvas-এ আঁকার আগে লোড নিশ্চিত করা
  // (বাংলা sample text না দিলে Bengali subset লোড হয় না)
  useEffect(() => {
    const redraw = () => setFontsReady(n => n + 1)
    document.fonts.addEventListener('loadingdone', redraw)

    Promise.all(
      [400, 600, 700].flatMap(weight => [
        document.fonts.load(`${weight} 40px "Noto Serif Bengali"`, 'খবরনামা'),
        document.fonts.load(`${weight} 40px "Inter"`, 'Khobornama')
      ])
    ).finally(redraw)

    return () => document.fonts.removeEventListener('loadingdone', redraw)
  }, [])

  const options = {
    data,
    image,
    logo,
    logoPlate,
    format,
    layout,
    zoom,
    posX: positionX,
    posY: positionY,
    titleScale: titleScale / 100
  }

  // Live preview
  useEffect(() => {
    const canvas = canvasRef.current
    canvas.width = FORMATS[format].w
    canvas.height = FORMATS[format].h

    const result = renderCard(canvas.getContext('2d'), options)
    overflowRef.current = result
    // শুধু বদলালে setState, না হলে React বারবার update-এর warning দিতে পারে
    const key = result.warnings.join()
    if (key !== warningKey.current) {
      warningKey.current = key
      setWarnings(result.warnings)
    }
  }, [
    data,
    image,
    logo,
    logoPlate,
    format,
    layout,
    zoom,
    positionX,
    positionY,
    titleScale,
    fontsReady
  ])

  // ---------- Upload: click, drag-drop, paste ----------
  const resetPosition = () => {
    setZoom(100)
    setPositionX(50)
    setPositionY(50)
  }

  const handleFile = useCallback(file => {
    if (!file) return
    setMessage(null)

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return fail('JPG, PNG অথবা WebP ছবি নির্বাচন করুন।')
    }
    if (file.size > 15 * 1024 * 1024) {
      return fail('ছবির সাইজ সর্বোচ্চ ১৫ MB হতে পারবে।')
    }

    const id = ++uploadId.current
    const reader = new FileReader()

    reader.onerror = () => fail('ছবি পড়তে সমস্যা হয়েছে।')
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => fail('ছবিটি খোলা যায়নি। অন্য ছবি নির্বাচন করুন।')
      img.onload = () => {
        if (id !== uploadId.current) return
        setImage(img)
        setFileName(file.name)
        resetPosition()
        done(
          img.naturalWidth < 1080
            ? 'ছবি যুক্ত হয়েছে। তবে resolution কম, export ঝাপসা হতে পারে।'
            : 'ছবি সফলভাবে যুক্ত হয়েছে।'
        )
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  }, [])

  useEffect(() => {
    const onPaste = event => {
      const file = [...(event.clipboardData?.files || [])].find(f =>
        f.type.startsWith('image/')
      )
      if (file) handleFile(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handleFile])

  // ---------- Drag to reposition ----------
  const startDrag = event => {
    if (!image) return fileRef.current?.click()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  const onDrag = event => {
    if (!dragRef.current) return

    const ratio = FORMATS[format].w / event.currentTarget.clientWidth
    const dx = (event.clientX - dragRef.current.x) * ratio
    const dy = (event.clientY - dragRef.current.y) * ratio
    const { overflowX, overflowY } = overflowRef.current
    const move = (delta, overflow) => value =>
      overflow > 0
        ? Math.min(100, Math.max(0, value - (delta / overflow) * 100))
        : value

    setPositionX(move(dx, overflowX))
    setPositionY(move(dy, overflowY))
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  const endDrag = () => {
    dragRef.current = null
  }

  // ---------- Export ----------
  const createBlob = async (type, scale) => {
    await document.fonts.ready

    const canvas = document.createElement('canvas')
    canvas.width = FORMATS[format].w * scale
    canvas.height = FORMATS[format].h * scale

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('Canvas পাওয়া যায়নি')

    ctx.scale(scale, scale)
    ctx.imageSmoothingQuality = 'high'
    renderCard(ctx, options)

    return new Promise((resolve, reject) =>
      canvas.toBlob(
        blob =>
          blob ? resolve(blob) : reject(new Error('ছবি তৈরি করা যায়নি')),
        `image/${type}`,
        0.92
      )
    )
  }

  const run = async task => {
    if (!image) return fail('প্রথমে একটি ছবি আপলোড করুন।')
    if (!data.title.trim()) return fail('ছবির একটি শিরোনাম লিখুন।')

    try {
      setBusy(true)
      setMessage(null)
      await task()
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error(err)
        fail(err?.message || 'কাজটি সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।')
      }
    } finally {
      setBusy(false)
    }
  }

  const fileFor = blob =>
    `khobornama-${format}-${Date.now()}.${
      blob.type === 'image/jpeg' ? 'jpg' : 'png'
    }`

  const download = () =>
    run(async () => {
      const blob = await createBlob(fileType, quality)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileFor(blob)
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 3000)
      done('Photo Card download শুরু হয়েছে।')
    })

  const copy = () =>
    run(async () => {
      if (!navigator.clipboard?.write || !window.ClipboardItem) {
        throw new Error('এই browser-এ copy সাপোর্ট নেই, Download ব্যবহার করুন।')
      }
      // Safari-র জন্য Promise সরাসরি দিতে হয়
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': createBlob('png', 1) })
      ])
      done('Clipboard-এ copy হয়েছে।')
    })

  const share = () =>
    run(async () => {
      const blob = await createBlob('jpeg', 1)
      const file = new File([blob], fileFor(blob), { type: blob.type })

      if (!navigator.canShare?.({ files: [file] })) {
        throw new Error(
          'এই browser-এ share সাপোর্ট নেই, Download ব্যবহার করুন।'
        )
      }
      await navigator.share({ files: [file], title: data.title })
    })

  const reset = () => {
    uploadId.current++
    setData(emptyData())
    setImage(null)
    setFileName('')
    setLayout('overlay')
    setFormat('portrait')
    setTitleScale(100)
    setLogoPlate(true)
    resetPosition()
    setMessage(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const input = (key, extra) => (
    <input
      value={data[key]}
      onChange={e => update(key, e.target.value)}
      className={inputClass}
      {...extra}
    />
  )

  const { w, h } = FORMATS[format]

  return (
    <main
      className='min-h-screen bg-[#E4E1DC] text-[#202020]'
      onDragOver={e => e.preventDefault()}
      onDrop={e => {
        e.preventDefault()
        handleFile(e.dataTransfer.files?.[0])
      }}
    >
      <div className='max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-7'>
        <header className='flex flex-wrap items-center justify-between gap-4 mb-6'>
          <div>
            <p className='text-xs font-semibold text-[#34483C] mb-1 flex items-center gap-2'>
              <FiImage /> খবরনামা / ফটো ডেস্ক
            </p>
            <h1 className='text-2xl sm:text-3xl font-bold'>
              Photo Card Studio
            </h1>
          </div>
          <button type='button' onClick={reset} className={secondaryButton}>
            <FiRefreshCw /> Reset
          </button>
        </header>

        <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
          {/* Preview: mobile-এ আগে দেখাবে */}
          <section className='lg:col-span-7 lg:order-2 lg:sticky lg:top-6 bg-[#F8F7F4] border border-[#202020]/10'>
            <div className='p-4 sm:p-6 flex justify-center'>
              <canvas
                ref={canvasRef}
                role='img'
                aria-label={`Photo card preview: ${data.title}`}
                onPointerDown={startDrag}
                onPointerMove={onDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className={`block max-w-full shadow-xl ${
                  image ? 'cursor-move' : 'cursor-pointer'
                }`}
                style={{
                  width: `min(100%, calc(70vh * ${w / h}))`,
                  height: 'auto',
                  touchAction: image ? 'none' : 'auto'
                }}
              />
            </div>

            <div className='px-5 pb-5 space-y-3'>
              <p className='text-xs text-[#202020]/55 flex items-center gap-2'>
                <FiMove />
                {image
                  ? 'ছবি টেনে position ঠিক করুন'
                  : 'ক্লিক, drag-drop অথবা Ctrl+V দিয়ে ছবি দিন'}
                <span className='ml-auto'>
                  {w * quality} × {h * quality}
                </span>
              </p>

              {warnings.map(text => (
                <p
                  key={text}
                  className='text-sm text-red-700 flex items-center gap-2'
                >
                  <FiAlertCircle /> {text}
                </p>
              ))}

              {message && (
                <p
                  role='status'
                  className={`p-3 border text-sm flex items-center gap-2 ${
                    message.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-[#34483C]/5 border-[#34483C]/20 text-[#34483C]'
                  }`}
                >
                  {message.type === 'error' ? <FiAlertCircle /> : <FiCheck />}
                  {message.text}
                </p>
              )}

              <div className='grid grid-cols-3 gap-2'>
                <button
                  type='button'
                  onClick={download}
                  disabled={busy}
                  className='flex items-center justify-center gap-2 px-4 py-3 bg-[#34483C] text-white text-sm font-bold disabled:opacity-50'
                >
                  <FiDownload /> {busy ? 'তৈরি হচ্ছে...' : 'Download'}
                </button>
                <button
                  type='button'
                  onClick={copy}
                  disabled={busy}
                  className={secondaryButton}
                >
                  <FiCopy /> Copy
                </button>
                <button
                  type='button'
                  onClick={share}
                  disabled={busy}
                  className={secondaryButton}
                >
                  <FiShare2 /> Share
                </button>
              </div>
            </div>
          </section>

          {/* Editor */}
          <section className='lg:col-span-5 lg:order-1 bg-[#F8F7F4] border border-[#202020]/10 p-5 sm:p-6 space-y-5'>
            <button
              type='button'
              onClick={() => fileRef.current?.click()}
              className='w-full border-2 border-dashed border-[#34483C]/30 bg-[#34483C]/5 p-5 text-center'
            >
              <FiUpload size={24} className='mx-auto mb-2 text-[#34483C]' />
              <span className='block text-sm font-bold'>
                {image ? 'ছবি পরিবর্তন করুন' : 'ছবি নির্বাচন করুন'}
              </span>
              <span className='block text-xs text-[#202020]/50 mt-1 break-all'>
                {fileName || 'JPG, PNG, WebP · সর্বোচ্চ ১৫ MB'}
              </span>
            </button>
            <input
              ref={fileRef}
              type='file'
              accept='image/jpeg,image/png,image/webp'
              className='hidden'
              onChange={e => {
                handleFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />

            <Field label='শিরোনাম *' count={`${data.title.length}/180`}>
              <textarea
                rows={3}
                maxLength={180}
                value={data.title}
                onChange={e => update('title', e.target.value)}
                placeholder='আকর্ষণীয় শিরোনাম লিখুন...'
                className={inputClass}
              />
            </Field>

            <Field label='ক্যাপশন' count={`${data.caption.length}/300`}>
              <textarea
                rows={3}
                maxLength={300}
                value={data.caption}
                onChange={e => update('caption', e.target.value)}
                placeholder='ছবির সংক্ষিপ্ত বিবরণ...'
                className={inputClass}
              />
            </Field>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <Field label='ক্যাটাগরি'>
                <select
                  value={data.category}
                  onChange={e => update('category', e.target.value)}
                  className={inputClass}
                >
                  {CATEGORIES.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Field>
              <Field label='স্থান'>
                {input('location', { placeholder: 'চট্টগ্রাম', maxLength: 60 })}
              </Field>
              <Field label='তারিখ'>{input('date', { maxLength: 40 })}</Field>
              <Field label='ফটোগ্রাফার'>
                {input('photographer', { placeholder: 'নাম', maxLength: 50 })}
              </Field>
              <Field label='ক্রেডিট'>
                {input('credit', { placeholder: 'Agency', maxLength: 50 })}
              </Field>
              <Field label='সূত্র'>
                {input('source', {
                  placeholder: 'নিজস্ব প্রতিবেদক',
                  maxLength: 50
                })}
              </Field>
            </div>

            <div className='border-t border-[#202020]/10 pt-5 space-y-4'>
              <Choices
                label='Size'
                value={format}
                onChange={setFormat}
                options={Object.entries(FORMATS).map(([id, f]) => [
                  id,
                  f.label
                ])}
              />
              <Choices
                label='Design'
                value={layout}
                onChange={setLayout}
                options={Object.entries(LAYOUTS)}
              />
              <Slider
                label='শিরোনামের আকার'
                value={titleScale}
                min={70}
                max={130}
                onChange={setTitleScale}
              />
              {image && (
                <>
                  <Slider
                    label='Zoom'
                    value={zoom}
                    min={100}
                    max={250}
                    onChange={setZoom}
                  />
                  <button
                    type='button'
                    onClick={resetPosition}
                    className='text-xs text-[#34483C] font-bold hover:underline'
                  >
                    Reset Image Position
                  </button>
                </>
              )}
              {logo && (
                <label className='flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    checked={logoPlate}
                    onChange={e => setLogoPlate(e.target.checked)}
                    className='accent-[#34483C]'
                  />
                  লোগোর পেছনে হালকা বক্স
                </label>
              )}
              <Choices
                label='File type'
                value={fileType}
                onChange={setFileType}
                options={[
                  ['png', 'PNG'],
                  ['jpeg', 'JPG']
                ]}
              />
              <Choices
                label='Quality'
                value={quality}
                onChange={setQuality}
                options={[
                  [1, 'Standard'],
                  [2, '2× HD']
                ]}
              />
            </div>

            <p className='text-xs text-[#202020]/50'>
              <FiCheck className='inline text-[#34483C] mr-1' />
              ছবি আপনার ডিভাইসেই process হয়, server-এ upload হয় না।
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}

export default PhotoCardCreator
