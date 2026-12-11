import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'

import {
  FiMenu,
  FiX,
  FiSearch,
  FiTrendingUp,
  FiChevronDown,
  FiArrowRight,
  FiCalendar,
  FiSettings,
  FiLogOut,
  FiUser
} from 'react-icons/fi'

import { useAuth } from '../context/AuthContext'

const LOGO = 'https://i.imgur.com/Xkp2QhW.png'

const categories = [
  { name: 'জাতীয়', slug: 'national' },
  { name: 'রাজনীতি', slug: 'politics' },
  { name: 'অর্থনীতি', slug: 'economy' },
  { name: 'আন্তর্জাতিক', slug: 'international' },
  { name: 'সারাদেশ', slug: 'country' },
  { name: 'খেলা', slug: 'sports' },
  { name: 'ধর্ম', slug: 'religion' },
  { name: 'স্বাস্থ্য', slug: 'health' },
  { name: 'আইন ও আদালত', slug: 'law-court' },
  { name: 'শিক্ষা ও শিক্ষাঙ্গন', slug: 'education' },
  { name: 'বিনোদন', slug: 'entertainment' },
  { name: 'কৃষি', slug: 'agriculture' },
  { name: 'প্রবাস', slug: 'expatriates' },
  { name: 'লাইফস্টাইল', slug: 'lifestyle' },
  { name: 'ভিডিও', slug: 'video' },
  { name: 'কলাম', slug: 'column' },
  { name: 'ফিচার', slug: 'feature' },
  { name: 'মতামত', slug: 'opinion' },
  { name: 'সাহিত্য', slug: 'literature' },
  { name: 'অন্যান্য', slug: 'others' }
]

const mainCategories = categories.slice(0, 12)
const moreCategories = categories.slice(12)

const navLinks = [
  { name: 'প্রচ্ছদ', path: '/' },
  // { name: 'সর্বশেষ', path: '/latest' },
  // { name: 'জনপ্রিয়', path: '/popular', icon: true }
]

const utilityLinks = [
  { name: 'আমাদের সম্পর্কে', path: '/about' },
  { name: 'যোগাযোগ', path: '/contact' },
  { name: 'ক্যারিয়ার', path: '/career' },
  { name: 'বিজ্ঞাপন', path: '/advertisement' }
]

const roleLabels = {
  admin: 'অ্যাডমিন',
  'sub-editor': 'সম্পাদক',
  advertiser: 'বিজ্ঞাপনদাতা',
  user: 'ব্যবহারকারী'
}

// ==========================================
// DATE INFORMATION
// ==========================================

const getDateInfo = () => {
  const now = new Date()

  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(now)

  const getValue = type => Number(dateParts.find(p => p.type === type)?.value)

  const year = getValue('year')
  const month = getValue('month')
  const day = getValue('day')

  const english = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now)

  const banglaMonths = [
    'বৈশাখ',
    'জ্যৈষ্ঠ',
    'আষাঢ়',
    'শ্রাবণ',
    'ভাদ্র',
    'আশ্বিন',
    'কার্তিক',
    'অগ্রহায়ণ',
    'পৌষ',
    'মাঘ',
    'ফাল্গুন',
    'চৈত্র'
  ]

  const banglaDigits = value =>
    String(value).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])

  const banglaYear =
    month > 4 || (month === 4 && day >= 14) ? year - 593 : year - 594

  const startYear = banglaYear + 593

  const currentDate = Date.UTC(year, month - 1, day)
  const startDate = Date.UTC(startYear, 3, 14)

  let remainingDays = Math.floor((currentDate - startDate) / 86400000)

  const februaryYear = banglaYear + 594

  const isLeapYear =
    februaryYear % 4 === 0 &&
    (februaryYear % 100 !== 0 || februaryYear % 400 === 0)

  const monthLengths = [
    31,
    31,
    31,
    31,
    31,
    31,
    30,
    30,
    30,
    30,
    isLeapYear ? 30 : 29,
    30
  ]

  let banglaMonthIndex = 0

  while (
    banglaMonthIndex < 11 &&
    remainingDays >= monthLengths[banglaMonthIndex]
  ) {
    remainingDays -= monthLengths[banglaMonthIndex]
    banglaMonthIndex++
  }

  const banglaDay = remainingDays + 1

  const bangla =
    `${banglaDigits(banglaDay)} ${banglaMonths[banglaMonthIndex]}, ` +
    `${banglaDigits(banglaYear)} বঙ্গাব্দ`

  const hijriParts = new Intl.DateTimeFormat(
    'bn-BD-u-ca-islamic-umalqura-nu-beng',
    {
      timeZone: 'Asia/Dhaka',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }
  ).formatToParts(now)

  const hijriDay = hijriParts.find(p => p.type === 'day')?.value
  const hijriMonth = hijriParts.find(p => p.type === 'month')?.value
  const hijriYear = hijriParts.find(p => p.type === 'year')?.value

  const hijri = `${hijriDay} ${hijriMonth}, ${hijriYear} হিজরি`

  return { english, bangla, hijri }
}

// ==========================================
// NAVBAR COMPONENT
// ==========================================

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [accountDockOpen, setAccountDockOpen] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)

  const { user, isAuthenticated, isAdmin, logout } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  // Refs
  const headerRef = useRef(null)
  const moreRef = useRef(null)
  const searchRef = useRef(null)
  const searchButtonRef = useRef(null)
  const accountDockRef = useRef(null)
  const moreCloseTimerRef = useRef(null)

  const dates = useMemo(getDateInfo, [])

  // ==========================================
  // CLOSE MENUS
  // ==========================================

  const closeMenus = useCallback(() => {
    setMobileOpen(false)
    setSearchOpen(false)
    setMoreOpen(false)
  }, [])

  const openMoreMenu = () => {
    if (moreCloseTimerRef.current) {
      clearTimeout(moreCloseTimerRef.current)
      moreCloseTimerRef.current = null
    }

    setMoreOpen(true)
  }

  const closeMoreMenu = () => {
    if (moreCloseTimerRef.current) {
      clearTimeout(moreCloseTimerRef.current)
    }

    moreCloseTimerRef.current = setTimeout(() => {
      setMoreOpen(false)
      moreCloseTimerRef.current = null
    }, 180)
  }

  const toggleMoreMenu = () => {
    if (moreCloseTimerRef.current) {
      clearTimeout(moreCloseTimerRef.current)
      moreCloseTimerRef.current = null
    }

    setMoreOpen(prev => !prev)
  }

  // ==========================================
  // DASHBOARD BASED ON ROLE
  // ==========================================

  const dashboardPath = isAdmin
    ? '/admin'
    : user?.role === 'sub-editor'
    ? '/sub-editor'
    : user?.role === 'advertiser'
    ? '/advertiser/dashboard'
    : '/profile'

  const dashboardLabel = isAdmin
    ? 'অ্যাডমিন প্যানেল'
    : user?.role === 'sub-editor'
    ? 'সম্পাদনা প্যানেল'
    : user?.role === 'advertiser'
    ? 'বিজ্ঞাপনদাতা প্যানেল'
    : 'ড্যাশবোর্ড'

  // ==========================================
  // ROUTE CHANGE
  // ==========================================

  useEffect(() => {
    closeMenus()
    setAccountDockOpen(false)
  }, [location.pathname, location.search, closeMenus])

  // ==========================================
  // SCROLL DETECTION
  // ==========================================

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // ==========================================
  // OUTSIDE CLICK & ESCAPE
  // ==========================================

  useEffect(() => {
    const handlePointer = event => {
      const target = event.target

      if (!headerRef.current?.contains(target)) {
        closeMenus()
      }

      if (!moreRef.current?.contains(target)) {
        setMoreOpen(false)
      }

      if (
        !searchRef.current?.contains(target) &&
        !searchButtonRef.current?.contains(target)
      ) {
        setSearchOpen(false)
      }

      if (!accountDockRef.current?.contains(target)) {
        setAccountDockOpen(false)
      }
    }

    const handleEscape = event => {
      if (event.key === 'Escape') {
        closeMenus()
        setAccountDockOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [closeMenus])

  // Cleanup dropdown timer
  useEffect(() => {
    return () => {
      if (moreCloseTimerRef.current) {
        clearTimeout(moreCloseTimerRef.current)
      }
    }
  }, [])

  // ==========================================
  // PREVENT BACKGROUND SCROLL
  // ==========================================

  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  // ==========================================
  // SEARCH HANDLER
  // ==========================================

  const handleSearch = event => {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) return

    navigate(`/?search=${encodeURIComponent(query)}`)

    setSearchQuery('')
    closeMenus()
  }

  // ==========================================
  // TOGGLE SEARCH
  // ==========================================

  const toggleSearch = () => {
    setSearchOpen(prev => !prev)
    setMobileOpen(false)
    setMoreOpen(false)
  }

  // ==========================================
  // TOGGLE MOBILE MENU
  // ==========================================

  const toggleMobile = () => {
    setMobileOpen(prev => !prev)
    setSearchOpen(false)
    setMoreOpen(false)
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    setAccountDockOpen(false)
    closeMenus()

    try {
      await logout()
      navigate('/')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  // ==========================================
  // ACTIVE CATEGORY
  // ==========================================

  const isMoreActive = moreCategories.some(
    item => location.pathname === `/category/${item.slug}`
  )

  // ==========================================
  // PRIMARY NAVIGATION STYLES
  // ==========================================

  const primaryClass = ({ isActive }) =>
    `group relative h-full flex items-center justify-center
     whitespace-nowrap px-2 lg:px-2.5
     text-[16px] lg:text-[17px] font-semibold
     transition-all duration-300 ease-out
     ${
       isActive
         ? 'text-[#34483C] bg-[#34483C]/[0.045]'
         : 'text-[#202020]/75 hover:text-[#34483C] hover:bg-[#34483C]/[0.045]'
     }
     after:content-[''] after:absolute after:bottom-0
     after:left-1/2 after:-translate-x-1/2
     after:h-[3px] after:rounded-t-full
     after:bg-[#34483C]
     after:transition-all after:duration-300 after:ease-out
     ${
       isActive
         ? 'after:w-[calc(100%-16px)]'
         : 'after:w-0 hover:after:w-[calc(100%-16px)]'
     }`

  // ==========================================
  // CATEGORY NAVIGATION STYLES
  // ==========================================

  const categoryClass = ({ isActive }) =>
    `group relative h-full flex items-center justify-center
     whitespace-nowrap px-2
     text-[15px] lg:text-[16px] font-medium
     transition-all duration-300 ease-out
     ${
       isActive
         ? 'text-[#34483C] font-bold bg-[#34483C]/[0.035]'
         : 'text-[#202020]/70 hover:text-[#34483C] hover:bg-[#34483C]/[0.045]'
     }
     after:content-[''] after:absolute after:bottom-0
     after:left-1/2 after:-translate-x-1/2
     after:h-[2px] after:rounded-t-full
     after:bg-[#34483C]
     after:transition-all after:duration-300 after:ease-out
     ${
       isActive
         ? 'after:w-[calc(100%-16px)]'
         : 'after:w-0 hover:after:w-[calc(100%-16px)]'
     }`

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      {/* =========================================
          TOP INFORMATION BAR
      ========================================= */}

      <div className='hidden md:block bg-[#202020] text-white'>
        <div className='max-w-screen-xl mx-auto px-5 lg:px-8'>
          <div className='h-9 flex items-center justify-between'>
            {/* Date Information */}
            <div className='flex items-center gap-2 text-[12px] text-white/75'>
              <FiCalendar size={13} className='text-[#A9B7AA] shrink-0' />

              <span>{dates.english}</span>

              <span className='text-white/20'>|</span>

              <span>{dates.bangla}</span>

              <span className='text-white/20'>|</span>

              <span>{dates.hijri}</span>
            </div>

            {/* Utility Links */}
            <div className='flex items-center gap-6'>
              {utilityLinks.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className='relative text-[12px] text-white/65
                    hover:text-white transition-colors duration-200
                    after:absolute after:left-0 after:-bottom-1
                    after:h-px after:w-0 after:bg-white
                    after:transition-all after:duration-300
                    hover:after:w-full'
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================
          MASTHEAD
      ========================================= */}

      <div className='hidden md:block bg-white'>
        <div className='max-w-screen-xl mx-auto px-5 lg:px-8'>
          <div className='h-[100px] flex items-center justify-between gap-10'>
            {/* Logo */}
            <Link to='/' aria-label='খবরনামা হোম' className='shrink-0 group'>
              <img
                src={LOGO}
                alt='খবরনামা'
                className='h-[74px] w-auto object-contain
                  transition-transform duration-300
                  group-hover:scale-[1.025]'
              />
            </Link>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              role='search'
              className='w-full max-w-[430px]'
            >
              <div className='relative group'>
                <FiSearch
                  size={19}
                  className='absolute left-4 top-1/2
                    -translate-y-1/2 text-[#34483C]
                    transition-transform duration-300
                    group-focus-within:scale-110'
                />

                <input
                  type='search'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder='আপনার পছন্দের সংবাদ খুঁজুন...'
                  aria-label='সংবাদ খুঁজুন'
                  className='w-full h-12 pl-11 pr-14
                    bg-[#F8F7F4] border border-[#202020]/10
                    text-sm text-[#202020]
                    placeholder:text-[#202020]/40
                    outline-none
                    transition-all duration-300
                    focus:bg-white focus:border-[#34483C]/60
                    focus:shadow-[0_0_0_3px_rgba(52,72,60,0.07)]'
                />

                <button
                  type='submit'
                  aria-label='অনুসন্ধান'
                  className='absolute right-1.5 top-1/2
                    -translate-y-1/2 h-9 w-10
                    flex items-center justify-center
                    bg-[#34483C] text-white
                    hover:bg-[#26382D]
                    active:scale-95
                    transition-all duration-200'
                >
                  <FiArrowRight
                    size={19}
                    className='transition-transform duration-200
                      group-hover:translate-x-0.5'
                  />
                </button>
              </div>
            </form>

            {/* Editorial Identity */}
            <div className='hidden lg:block text-right shrink-0'>
              <p
                className='text-[15px] tracking-[0.18em]
                text-[#34483C] font-bold'
              >
                সম্পাদকীয়
              </p>

              {/* <p className='text-[12px] text-[#202020]/50 mt-1'>
                সময়ের সত্য কথন
              </p> */}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================
          MAIN STICKY HEADER
      ========================================= */}

      <header
        ref={headerRef}
        className={`sticky top-0 z-50 bg-white
          transition-shadow duration-300
          ${
            scrolled ? 'shadow-[0_4px_20px_rgba(32,32,32,0.09)]' : 'shadow-none'
          }`}
      >
        {/* =====================================
            MOBILE HEADER
        ===================================== */}

        <div className='md:hidden border-b border-[#202020]/10'>
          <div className='max-w-screen-xl mx-auto px-4'>
            <div className='h-[64px] flex items-center justify-between'>
              <Link
                to='/'
                aria-label='খবরনামা হোম'
                onClick={closeMenus}
                className='shrink-0'
              >
                <img
                  src={LOGO}
                  alt='খবরনামা'
                  className='h-[48px] w-auto object-contain'
                />
              </Link>

              <div className='flex items-center gap-1'>
                {/* Search Toggle */}
                <button
                  ref={searchButtonRef}
                  type='button'
                  onClick={toggleSearch}
                  aria-label='সংবাদ খুঁজুন'
                  aria-expanded={searchOpen}
                  className={`w-10 h-10 flex items-center
                    justify-center rounded-sm
                    transition-all duration-200
                    ${
                      searchOpen
                        ? 'bg-[#34483C] text-white'
                        : 'text-[#202020] hover:bg-[#34483C]/[0.07] hover:text-[#34483C]'
                    }`}
                >
                  {searchOpen ? <FiX size={21} /> : <FiSearch size={21} />}
                </button>

                {/* Menu Toggle */}
                <button
                  type='button'
                  onClick={toggleMobile}
                  aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
                  aria-expanded={mobileOpen}
                  aria-controls='mobile-navigation'
                  className={`w-10 h-10 flex items-center
                    justify-center rounded-sm
                    transition-all duration-200
                    ${
                      mobileOpen
                        ? 'bg-[#34483C] text-white'
                        : 'text-[#202020] hover:bg-[#34483C]/[0.07] hover:text-[#34483C]'
                    }`}
                >
                  {mobileOpen ? <FiX size={23} /> : <FiMenu size={23} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================
            MOBILE SEARCH
        ===================================== */}

        {searchOpen && (
          <div
            ref={searchRef}
            className='md:hidden bg-white px-4 py-4
              border-b border-[#202020]/10
              animate-in fade-in slide-in-from-top-2 duration-200'
          >
            <form onSubmit={handleSearch} role='search'>
              <div className='relative'>
                <FiSearch
                  size={18}
                  className='absolute left-4 top-1/2
                    -translate-y-1/2 text-[#34483C]'
                />

                <input
                  autoFocus
                  type='search'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder='আপনার পছন্দের সংবাদ খুঁজুন...'
                  aria-label='সংবাদ খুঁজুন'
                  className='w-full h-12 pl-11 pr-4
                    bg-[#F8F7F4] border border-[#202020]/10
                    text-sm text-[#202020] outline-none
                    transition-all duration-200
                    focus:bg-white focus:border-[#34483C]
                    focus:shadow-[0_0_0_3px_rgba(52,72,60,0.07)]'
                />
              </div>
            </form>
          </div>
        )}

        {/* =====================================
            DESKTOP NAVIGATION
        ===================================== */}

        <nav
          aria-label='প্রধান মেনু'
          className='hidden md:block border-b border-[#202020]/10'
        >
          <div className='max-w-screen-xl mx-auto px-5 lg:px-8'>
            <div className='h-[58px] flex items-center gap-4 lg:gap-6'>
              {/* Compact Logo */}
              <Link
                to='/'
                aria-label='খবরনামা হোম'
                aria-hidden={!scrolled}
                tabIndex={scrolled ? 0 : -1}
                className={`shrink-0 overflow-hidden
                  transition-all duration-300 ease-out
                  ${
                    scrolled
                      ? 'w-[95px] opacity-100 translate-x-0'
                      : 'w-0 opacity-0 -translate-x-2 pointer-events-none'
                  }`}
              >
                <img
                  src={LOGO}
                  alt='খবরনামা'
                  className='h-8 w-auto object-contain'
                />
              </Link>

              {/* Primary Links */}
              <div
                className='flex items-center gap-3 lg:gap-5
                shrink-0 h-full'
              >
                {navLinks.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={primaryClass}
                  >
                    {item.icon && (
                      <FiTrendingUp
                        size={16}
                        className='mr-1.5 transition-transform
                          duration-300 group-hover:-translate-y-0.5'
                      />
                    )}

                    {item.name}
                  </NavLink>
                ))}
              </div>

              {/* Categories */}
              <div
                className='flex-1 min-w-0 h-full
                flex items-center gap-3 lg:gap-4
                overflow-x-auto
                [scrollbar-width:none]
                [&::-webkit-scrollbar]:hidden'
              >
                {mainCategories.map(category => (
                  <NavLink
                    key={category.slug}
                    to={`/category/${category.slug}`}
                    className={categoryClass}
                  >
                    {category.name}
                  </NavLink>
                ))}
              </div>

              {/* =================================
                  MORE DROPDOWN
              ================================= */}

              <div
                className='relative shrink-0 h-full'
                ref={moreRef}
                onMouseEnter={openMoreMenu}
                onMouseLeave={closeMoreMenu}
                onFocus={openMoreMenu}
              >
                <button
                  type='button'
                  onClick={toggleMoreMenu}
                  aria-expanded={moreOpen}
                  aria-haspopup='true'
                  className={`relative h-full flex items-center
                    gap-1.5 px-2.5
                    text-[15px] font-semibold
                    transition-all duration-200
                    ${
                      isMoreActive || moreOpen
                        ? 'text-[#34483C] bg-[#34483C]/[0.05]'
                        : 'text-[#202020]/75 hover:text-[#34483C] hover:bg-[#34483C]/[0.05]'
                    }
                    after:absolute after:bottom-0 after:left-1/2
                    after:-translate-x-1/2 after:h-[3px]
                    after:rounded-t-full after:bg-[#34483C]
                    after:transition-all after:duration-300
                    ${
                      isMoreActive
                        ? 'after:w-[calc(100%-20px)]'
                        : 'after:w-0 hover:after:w-[calc(100%-20px)]'
                    }`}
                >
                  আরও
                  <FiChevronDown
                    size={16}
                    className={`transition-transform duration-300
                      ${moreOpen ? 'rotate-180' : 'rotate-0'}`}
                  />
                </button>

                {/* Dropdown Menu */}
                <div
                  className={`absolute right-0 top-full w-60
                    bg-white border border-[#202020]/[0.08]
                    shadow-[0_12px_35px_rgba(32,32,32,0.13)]
                    z-[60] py-2
                    transition-all duration-200 origin-top-right
                    ${
                      moreOpen
                        ? 'opacity-100 visible translate-y-0 scale-100'
                        : 'opacity-0 invisible translate-y-2 scale-[0.98] pointer-events-none'
                    }`}
                >
                  <div
                    className='px-4 py-3 mb-1
                    border-b border-[#202020]/[0.07]'
                  >
                    <p
                      className='text-[10px] tracking-[0.16em]
                      text-[#34483C] font-bold'
                    >
                      সংবাদ বিভাগ
                    </p>

                    <p className='text-xs text-[#202020]/45 mt-1'>
                      আরও সংবাদ ও বিভাগ দেখুন
                    </p>
                  </div>

                  <div
                    className='max-h-[65vh] overflow-y-auto
                    [scrollbar-width:thin]'
                  >
                    {moreCategories.map(category => (
                      <NavLink
                        key={category.slug}
                        to={`/category/${category.slug}`}
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) =>
                          `group flex items-center justify-between
                            px-4 py-2.5 text-[14px]
                            transition-all duration-200
                            ${
                              isActive
                                ? 'bg-[#34483C]/[0.08] text-[#34483C] font-bold border-l-[3px] border-[#34483C] pl-[13px]'
                                : 'text-[#202020]/80 hover:bg-[#34483C]/[0.045] hover:text-[#34483C] hover:pl-5'
                            }`
                        }
                      >
                        {category.name}

                        <FiArrowRight
                          size={14}
                          className='opacity-0 -translate-x-1
                            group-hover:opacity-100
                            group-hover:translate-x-0
                            transition-all duration-200'
                        />
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* =====================================
            MOBILE NAVIGATION
        ===================================== */}

        {mobileOpen && (
          <div
            id='mobile-navigation'
            className='md:hidden absolute top-full left-0 right-0
              w-full bg-white border-t border-[#202020]/10
              shadow-[0_12px_25px_rgba(32,32,32,0.12)]
              max-h-[calc(100dvh-64px)]
              overflow-y-auto overscroll-contain z-[55]'
          >
            {/* Date */}
            <div className='px-5 py-3 bg-[#202020] text-white'>
              <div className='flex items-center gap-2 text-[11px]'>
                <FiCalendar size={13} className='text-[#A9B7AA] shrink-0' />

                <span>{dates.english}</span>
              </div>

              <div
                className='flex flex-wrap items-center
                gap-x-2 gap-y-1 mt-2 pl-[21px] text-[10px]'
              >
                <span className='text-[#A9B7AA]'>{dates.bangla}</span>

                <span className='text-white/30'>|</span>

                <span className='text-[#A9B7AA]'>{dates.hijri}</span>
              </div>
            </div>

            {/* Primary Links */}
            <div
              className='grid grid-cols-3
              border-b border-[#202020]/10'
            >
              {navLinks.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `relative flex items-center justify-center
                      gap-1.5 py-4 text-[14px] font-semibold
                      border-r last:border-r-0
                      border-[#202020]/10
                      transition-all duration-200
                      ${
                        isActive
                          ? 'bg-[#34483C] text-white'
                          : 'text-[#202020] hover:bg-[#34483C]/[0.05] hover:text-[#34483C]'
                      }`
                  }
                >
                  {item.icon && <FiTrendingUp size={15} />}
                  {item.name}
                </NavLink>
              ))}
            </div>

            {/* Categories */}
            <div className='p-5'>
              <div
                className='flex items-center
                justify-between mb-3'
              >
                <h3
                  className='text-[15px] font-bold
                  text-[#34483C]'
                >
                  সংবাদ বিভাগ
                </h3>

                <span className='text-[11px] text-[#202020]/40'>
                  {categories.length.toLocaleString('bn-BD')} বিভাগ
                </span>
              </div>

              <div className='grid grid-cols-2 gap-x-5'>
                {categories.map(category => (
                  <NavLink
                    key={category.slug}
                    to={`/category/${category.slug}`}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `group flex items-center justify-between
                        py-3 px-1 text-[14px]
                        border-b border-[#202020]/[0.08]
                        transition-all duration-200
                        ${
                          isActive
                            ? 'text-[#34483C] font-bold bg-[#34483C]/[0.05] pl-2 border-l-2 border-l-[#34483C]'
                            : 'text-[#202020]/80 hover:text-[#34483C] hover:bg-[#34483C]/[0.04] hover:pl-2'
                        }`
                    }
                  >
                    {category.name}
                  </NavLink>
                ))}
              </div>
            </div>

            {/* Utility Links */}
            <div
              className='px-5 py-5
              bg-[#F8F7F4] border-t border-[#202020]/10'
            >
              <p
                className='text-[13px] font-bold
                text-[#34483C] mb-4'
              >
                খবরনামা
              </p>

              <div className='grid grid-cols-2 gap-y-4 gap-x-5'>
                {utilityLinks.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeMenus}
                    className='text-[13px] text-[#202020]/65
                      hover:text-[#34483C]
                      transition-colors duration-200'
                  >
                    {item.name}
                  </Link>
                ))}
              </div>

              <div
                className='mt-5 pt-4
                border-t border-[#202020]/10'
              >
                <p
                  className='text-[10px] tracking-[0.15em]
                  text-[#202020]/40'
                >
                  KHOBORNAMA © {new Date().getFullYear()}
                </p>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* =========================================
          ACCOUNT DOCK
      ========================================= */}

      {isAuthenticated && (
        <div
          ref={accountDockRef}
          className='fixed bottom-4 right-4
            md:bottom-5 md:right-6 z-[100]'
        >
          {/* =================================
              MOBILE ACCOUNT MENU
          ================================= */}

          {accountDockOpen && (
            <div
              className='absolute bottom-14 right-0
              w-56 bg-white border border-[#202020]/10
              shadow-[0_10px_35px_rgba(32,32,32,0.16)]
              rounded-sm overflow-hidden md:hidden
              animate-in fade-in slide-in-from-bottom-2 duration-200'
            >
              {/* User Information */}
              <div className='px-4 py-4 bg-[#202020]'>
                <p
                  className='text-[14px] text-white
                  font-semibold truncate'
                >
                  {user?.name || 'ব্যবহারকারী'}
                </p>

                <p className='text-[11px] text-white/50 mt-1'>
                  {roleLabels[user?.role] || 'ব্যবহারকারী'}
                </p>
              </div>

              {/* Profile */}
              <Link
                to='/profile'
                onClick={() => setAccountDockOpen(false)}
                className='group flex items-center gap-3
                  px-4 py-3.5 text-[13px] text-[#202020]
                  hover:bg-[#34483C]/[0.05]
                  hover:text-[#34483C]
                  transition-colors duration-200'
              >
                <FiUser
                  size={17}
                  className='text-[#202020]/50
                    group-hover:text-[#34483C]
                    transition-colors'
                />
                আমার প্রোফাইল
              </Link>

              {/* Dashboard */}
              <Link
                to={dashboardPath}
                onClick={() => setAccountDockOpen(false)}
                className='group flex items-center gap-3
                  px-4 py-3.5 text-[13px] text-[#34483C]
                  hover:bg-[#34483C]/[0.05]
                  transition-colors duration-200'
              >
                <FiSettings
                  size={17}
                  className='transition-transform duration-300
                    group-hover:rotate-45'
                />

                {dashboardLabel}
              </Link>

              {/* Logout */}
              <button
                type='button'
                onClick={handleLogout}
                className='group flex items-center gap-3
                  px-4 py-3.5 w-full text-[13px]
                  text-red-600 border-t border-[#202020]/10
                  hover:bg-red-50 transition-colors duration-200'
              >
                <FiLogOut
                  size={17}
                  className='transition-transform duration-200
                    group-hover:translate-x-0.5'
                />
                লগআউট
              </button>
            </div>
          )}

          {/* =================================
              DESKTOP ACCOUNT DOCK
          ================================= */}

          <div
            className='hidden md:flex items-center gap-1.5
            p-1.5 bg-[#202020]/95 backdrop-blur-xl
            border border-white/10 shadow-[0_5px_25px_rgba(0,0,0,0.2)]
            rounded-full'
          >
            {/* Profile */}
            <Link
              to='/profile'
              title='আমার প্রোফাইল'
              aria-label='আমার প্রোফাইল'
              className='group w-9 h-9 flex items-center
                justify-center rounded-full
                text-white/70 hover:bg-white/10
                hover:text-white
                transition-all duration-200'
            >
              <FiUser
                size={17}
                className='transition-transform duration-200
                  group-hover:scale-110'
              />
            </Link>

            {/* Dashboard */}
            <Link
              to={dashboardPath}
              title={dashboardLabel}
              aria-label={dashboardLabel}
              className='group w-9 h-9 flex items-center
                justify-center rounded-full
                text-white/70 hover:bg-[#34483C]
                hover:text-white
                transition-all duration-200'
            >
              <FiSettings
                size={17}
                className='transition-transform duration-300
                  group-hover:rotate-45'
              />
            </Link>

            <div className='w-px h-5 bg-white/15 mx-0.5' />

            {/* Logout */}
            <button
              type='button'
              onClick={handleLogout}
              title='লগআউট'
              aria-label='লগআউট'
              className='group w-9 h-9 flex items-center
                justify-center rounded-full
                text-red-300 hover:bg-red-500/15
                hover:text-red-200
                transition-all duration-200'
            >
              <FiLogOut
                size={17}
                className='transition-transform duration-200
                  group-hover:translate-x-0.5'
              />
            </button>
          </div>

          {/* =================================
              MOBILE PROFILE BUTTON
          ================================= */}

          <button
            type='button'
            onClick={() => setAccountDockOpen(prev => !prev)}
            aria-label='অ্যাকাউন্ট মেনু'
            aria-expanded={accountDockOpen}
            className='md:hidden w-12 h-12
              flex items-center justify-center
              bg-[#202020] text-white
              border border-white/10 shadow-lg rounded-full
              hover:bg-[#34483C] hover:scale-105
              active:scale-95
              transition-all duration-200'
          >
            {accountDockOpen ? <FiX size={20} /> : <FiUser size={20} />}
          </button>
        </div>
      )}
    </>
  )
}

export default Navbar
