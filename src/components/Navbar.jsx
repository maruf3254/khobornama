import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'

import {
  FiMenu,
  FiX,
  FiSearch,
  FiClock,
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
  { name: 'আইন ও আদালত', slug: 'law-court' },
  { name: 'অন্যান্য', slug: 'others' }
]

const mainCategories = categories.slice(0, 8)
const moreCategories = categories.slice(8)

const navLinks = [
  { name: 'প্রচ্ছদ', path: '/' },
  { name: 'সর্বশেষ', path: '/latest' },
  { name: 'জনপ্রিয়', path: '/popular', icon: true }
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

const getDateInfo = () => {
  const now = new Date()

  // Get current date according to Bangladesh time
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

  // English date
  const english = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now)

  // Bangladesh revised Bengali calendar (2019)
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

  // Hijri date: use Umm al-Qura calendar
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

  return {
    english,
    bangla,
    hijri
  }
}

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

  const dates = useMemo(getDateInfo, [])

  // Close navigation menus
  const closeMenus = useCallback(() => {
    setMobileOpen(false)
    setSearchOpen(false)
    setMoreOpen(false)
  }, [])

  // Dashboard path based on user role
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

  // Close menus after route change
  useEffect(() => {
    closeMenus()
    setAccountDockOpen(false)
  }, [location.pathname, location.search, closeMenus])

  // Scroll detection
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

  // Outside click and Escape handling
  useEffect(() => {
    const handlePointer = event => {
      const target = event.target

      // Header outside click
      if (!headerRef.current?.contains(target)) {
        closeMenus()
      }

      // More dropdown outside click
      if (!moreRef.current?.contains(target)) {
        setMoreOpen(false)
      }

      // Search outside click
      if (
        !searchRef.current?.contains(target) &&
        !searchButtonRef.current?.contains(target)
      ) {
        setSearchOpen(false)
      }

      // Account dock outside click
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

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  // Search handler
  const handleSearch = event => {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) return

    navigate(`/?search=${encodeURIComponent(query)}`)

    setSearchQuery('')
    closeMenus()
  }

  // Toggle search
  const toggleSearch = () => {
    setSearchOpen(prev => !prev)
    setMobileOpen(false)
    setMoreOpen(false)
  }

  // Toggle mobile menu
  const toggleMobile = () => {
    setMobileOpen(prev => !prev)
    setSearchOpen(false)
    setMoreOpen(false)
  }

  // Logout handler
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

  // Active category detection
  const isMoreActive = moreCategories.some(
    item => location.pathname === `/category/${item.slug}`
  )

  // Main navigation styles
  const primaryClass = ({ isActive }) =>
    `relative h-full flex items-center whitespace-nowrap text-[16px] lg:text-[17px] font-semibold transition-all duration-200 ${
      isActive
        ? 'text-[#34483C] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3px] after:bg-[#34483C]'
        : 'text-[#202020]/75 hover:text-[#34483C] hover:bg-[#34483C]/5'
    }`

  // Category navigation styles
  const categoryClass = ({ isActive }) =>
    `relative h-full flex items-center whitespace-nowrap text-[16px] font-medium transition-all duration-200 ${
      isActive
        ? 'text-[#34483C] font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3px] after:bg-[#34483C]'
        : 'text-[#202020]/70 hover:text-[#34483C] hover:bg-[#34483C]/5'
    }`

  return (
    <>
      {/* =========================================
          TOP INFORMATION BAR
      ========================================= */}

      <div className='hidden md:block bg-[#202020] text-[#FFF]'>
        <div className='max-w-screen-xl mx-auto px-5 lg:px-8'>
          <div className='h-9 flex items-center justify-between'>
            <div className='flex items-center gap-2 text-[12px] text-[#FFF]/75'>
              <FiCalendar size={13} className='text-[#A9B7AA]' />

              <span>{dates.english}</span>

              {dates.bangla && (
                <>
                  <span className='text-white/20'>|</span>
                  <span>{dates.bangla}</span>
                </>
              )}

              {dates.hijri && (
                <>
                  <span className='text-white/20'>|</span>
                  <span>{dates.hijri}</span>
                </>
              )}
            </div>

            <div className='flex items-center gap-6'>
              {utilityLinks.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className='text-[12px] text-[#FFF]/75 hover:text-white transition-colors'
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

      <div className='hidden md:block bg-[#FFF]'>
        <div className='max-w-screen-xl mx-auto px-5 lg:px-8'>
          <div className='h-[100px] flex items-center justify-between gap-10'>
            {/* Logo */}
            <Link to='/' aria-label='খবরনামা হোম' className='shrink-0'>
              <img
                src={LOGO}
                alt='খবরনামা'
                className='h-[74px] w-auto object-contain'
              />
            </Link>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              role='search'
              className='w-full max-w-[430px]'
            >
              <div className='relative'>
                <FiSearch
                  size={18}
                  className='absolute left-4 top-1/2 -translate-y-1/2 text-[#34483C]'
                />

                <input
                  type='search'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder='আপনার পছন্দের সংবাদ খুঁজুন...'
                  aria-label='সংবাদ খুঁজুন'
                  className='w-full h-12 pl-11 pr-14 bg-[#FFF] border border-[#202020]/10 text-sm text-[#202020] placeholder:text-[#202020]/40 outline-none focus:border-[#34483C] transition-colors'
                />

                <button
                  type='submit'
                  aria-label='অনুসন্ধান'
                  className='absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-10 flex items-center justify-center bg-[#34483C] text-white hover:bg-[#26382D] transition-colors'
                >
                  <FiArrowRight size={18} />
                </button>
              </div>
            </form>

            {/* Editorial Text */}
            <div className='hidden lg:block text-right shrink-0'>
              <p className='text-[11px] tracking-[0.15em] text-[#34483C] font-semibold'>
                খবরনামা
              </p>

              <p className='text-[12px] text-[#202020]/55 mt-1'>
                সময়ের সত্য কথন
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================
          MAIN STICKY HEADER
      ========================================= */}

      <header
        ref={headerRef}
        className={`sticky top-0 z-50 bg-[#FFF] transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_4px_18px_rgba(32,32,32,0.10)]' : ''
        }`}
      >
        {/* =====================================
            MOBILE HEADER
        ===================================== */}

        <div className='md:hidden border-b border-[#202020]/10'>
          <div className='max-w-screen-xl mx-auto px-4'>
            <div className='h-[64px] flex items-center justify-between'>
              <Link to='/' aria-label='খবরনামা হোম' onClick={closeMenus}>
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
                  className={`w-10 h-10 flex items-center justify-center transition-colors ${
                    searchOpen
                      ? 'bg-[#34483C] text-white'
                      : 'text-[#202020] hover:bg-[#FFF]'
                  }`}
                >
                  <FiSearch size={21} />
                </button>

                {/* Menu Toggle */}
                <button
                  type='button'
                  onClick={toggleMobile}
                  aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
                  aria-expanded={mobileOpen}
                  aria-controls='mobile-navigation'
                  className={`w-10 h-10 flex items-center justify-center transition-colors ${
                    mobileOpen
                      ? 'bg-[#34483C] text-white'
                      : 'bg-[#FFF] text-[#202020]'
                  }`}
                >
                  {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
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
            className='md:hidden bg-[#FFF] px-4 py-4 border-b border-[#202020]/10'
          >
            <form onSubmit={handleSearch} role='search'>
              <div className='relative'>
                <FiSearch
                  size={18}
                  className='absolute left-4 top-1/2 -translate-y-1/2 text-[#34483C]'
                />

                <input
                  autoFocus
                  type='search'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder='আপনার পছন্দের সংবাদ খুঁজুন...'
                  aria-label='সংবাদ খুঁজুন'
                  className='w-full h-12 pl-11 pr-4 bg-[#FFF]/50 border border-[#202020]/10 text-sm outline-none focus:border-[#34483C] transition-colors'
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
            <div className='h-[58px] flex items-center gap-5 lg:gap-7'>
              {/* Compact Logo */}
              <Link
                to='/'
                aria-label='খবরনামা হোম'
                aria-hidden={!scrolled}
                tabIndex={scrolled ? 0 : -1}
                className={`shrink-0 overflow-hidden transition-all duration-300 ${
                  scrolled
                    ? 'w-[95px] opacity-100'
                    : 'w-0 opacity-0 pointer-events-none'
                }`}
              >
                <img
                  src={LOGO}
                  alt='খবরনামা'
                  className='h-8 w-auto object-contain'
                />
              </Link>

              {/* Primary Links */}
              <div className='flex items-center gap-5 lg:gap-7 shrink-0 h-full'>
                {navLinks.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={primaryClass}
                  >
                    {item.icon && <FiTrendingUp size={15} className='mr-1.5' />}

                    {item.name}
                  </NavLink>
                ))}
              </div>

              {/* Categories */}
              <div className='flex-1 min-w-0 h-full flex items-center gap-5 lg:gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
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

              {/* More Dropdown */}
              <div className='relative shrink-0 h-full' ref={moreRef}>
                <button
                  type='button'
                  onClick={() => setMoreOpen(prev => !prev)}
                  aria-expanded={moreOpen}
                  aria-haspopup='true'
                  className={`h-full flex items-center gap-1.5 text-sm px-2 transition-all duration-200 ${
                    isMoreActive || moreOpen
                      ? 'text-[#34483C] font-bold bg-[#34483C]/5'
                      : 'text-[#202020]/75 hover:text-[#34483C] hover:bg-[#34483C]/5'
                  }`}
                >
                  আরও
                  <FiChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${
                      moreOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {moreOpen && (
                  <div className='absolute right-0 top-full w-56 bg-[#FFF] border border-[#202020]/10 shadow-xl z-[60] py-2'>
                    <p className='px-4 py-2 text-[10px] tracking-[0.2em] text-[#34483C] font-bold'>
                      অন্যান্য বিভাগ
                    </p>

                    {moreCategories.map(category => (
                      <NavLink
                        key={category.slug}
                        to={`/category/${category.slug}`}
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) =>
                          `block px-4 py-2.5 text-sm transition-all duration-200 ${
                            isActive
                              ? 'bg-[#34483C]/10 text-[#34483C] font-bold border-l-[3px] border-[#34483C]'
                              : 'text-[#202020] hover:bg-[#34483C]/5 hover:text-[#34483C] hover:pl-5'
                          }`
                        }
                      >
                        {category.name}
                      </NavLink>
                    ))}
                  </div>
                )}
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
            className='md:hidden absolute top-full left-0 right-0 w-full bg-[#FFF] border-t border-[#202020]/10 shadow-xl max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain z-[55]'
          >
            {/* Date */}

            <div className='px-5 py-2.5 bg-[#202020] text-[#FFF]'>
              <div className='flex items-center gap-2 text-[11px]'>
                <FiCalendar size={13} className='text-[#A9B7AA] shrink-0' />
                <span>{dates.english}</span>
              </div>

              <div className='flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 pl-[21px] text-[10px]'>
                <span className='text-[#A9B7AA]'>{dates.bangla}</span>

                <span className='text-white/30'>|</span>

                <span className='text-[#A9B7AA]'>{dates.hijri}</span>
              </div>
            </div>

            {/* Primary Links */}
            <div className='grid grid-cols-3 border-b border-[#202020]/10'>
              {navLinks.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `flex items-center justify-center gap-1.5 py-4 text-sm font-semibold border-r last:border-r-0 border-[#202020]/10 transition-colors ${
                      isActive
                        ? 'bg-[#34483C] text-white'
                        : 'text-[#202020] hover:bg-[#FFF]'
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
              <div className='flex items-center justify-between mb-3'>
                <h3 className='text-sm font-bold text-[#34483C]'>
                  সংবাদ বিভাগ
                </h3>

                <span className='text-[11px] text-[#202020]/40'>
                  {categories.length.toLocaleString('bn-BD')} বিভাগ
                </span>
              </div>

              <div className='grid grid-cols-2 gap-x-6'>
                {categories.map(category => (
                  <NavLink
                    key={category.slug}
                    to={`/category/${category.slug}`}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `py-3 text-sm border-b border-[#202020]/10 transition-all duration-200 ${
                        isActive
                          ? 'text-[#34483C] font-bold bg-[#34483C]/5 pl-2 border-l-2 border-l-[#34483C]'
                          : 'text-[#202020]/80 hover:text-[#34483C] hover:bg-[#34483C]/5'
                      }`
                    }
                  >
                    {category.name}
                  </NavLink>
                ))}
              </div>
            </div>

            {/* Utility Links */}
            <div className='px-5 py-5 bg-[#FFF]/60 border-t border-[#202020]/10'>
              <p className='text-xs font-bold text-[#34483C] mb-4'>খবরনামা</p>

              <div className='grid grid-cols-2 gap-y-4 gap-x-5'>
                {utilityLinks.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeMenus}
                    className='text-xs text-[#202020]/70 hover:text-[#34483C] transition-colors'
                  >
                    {item.name}
                  </Link>
                ))}
              </div>

              <div className='mt-5 pt-4 border-t border-[#202020]/10'>
                <p className='text-[10px] tracking-[0.15em] text-[#202020]/40'>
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
          className='fixed bottom-4 right-4 md:bottom-5 md:right-6 z-[100]'
        >
          {/* Mobile Account Menu */}
          {accountDockOpen && (
            <div className='absolute bottom-14 right-0 w-52 bg-[#fff] border border-[#202020]/10 shadow-xl rounded-sm overflow-hidden md:hidden'>
              {/* User Information */}
              <div className='px-4 py-3 bg-[#202020]'>
                <p className='text-sm text-white font-semibold truncate'>
                  {user?.name || 'ব্যবহারকারী'}
                </p>

                <p className='text-[10px] text-white/50 mt-1'>
                  {roleLabels[user?.role] || 'ব্যবহারকারী'}
                </p>
              </div>

              {/* Profile */}
              <Link
                to='/profile'
                onClick={() => setAccountDockOpen(false)}
                className='flex items-center gap-3 px-4 py-3 text-sm text-[#202020] hover:bg-[#FFF] transition-colors'
              >
                <FiUser size={16} />
                আমার প্রোফাইল
              </Link>

              {/* Dashboard */}
              <Link
                to={dashboardPath}
                onClick={() => setAccountDockOpen(false)}
                className='flex items-center gap-3 px-4 py-3 text-sm text-[#34483C] hover:bg-[#FFF] transition-colors'
              >
                <FiSettings size={16} />
                {dashboardLabel}
              </Link>

              {/* Logout */}
              <button
                type='button'
                onClick={handleLogout}
                className='flex items-center gap-3 px-4 py-3 w-full text-sm text-red-600 border-t border-[#202020]/10 hover:bg-red-50 transition-colors'
              >
                <FiLogOut size={16} />
                লগআউট
              </button>
            </div>
          )}

          {/* Desktop Account Dock */}
          <div className='hidden md:flex items-center gap-1 p-1.5 bg-[#202020]/95 backdrop-blur-md border border-white/10 shadow-lg rounded-full'>
            <Link
              to='/profile'
              title='আমার প্রোফাইল'
              className='w-9 h-9 flex items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors'
            >
              <FiUser size={17} />
            </Link>

            <Link
              to={dashboardPath}
              title={dashboardLabel}
              className='w-9 h-9 flex items-center justify-center rounded-full text-white/70 hover:bg-[#34483C] hover:text-white transition-colors'
            >
              <FiSettings size={17} />
            </Link>

            <div className='w-px h-5 bg-white/15 mx-0.5' />

            <button
              type='button'
              onClick={handleLogout}
              title='লগআউট'
              className='w-9 h-9 flex items-center justify-center rounded-full text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors'
            >
              <FiLogOut size={17} />
            </button>
          </div>

          {/* Mobile Profile Button */}
          <button
            type='button'
            onClick={() => setAccountDockOpen(prev => !prev)}
            aria-label='অ্যাকাউন্ট মেনু'
            aria-expanded={accountDockOpen}
            className='md:hidden w-11 h-11 flex items-center justify-center bg-[#202020] text-white border border-white/10 shadow-lg rounded-full hover:bg-[#34483C] transition-colors'
          >
            {accountDockOpen ? <FiX size={19} /> : <FiUser size={19} />}
          </button>
        </div>
      )}
    </>
  )
}

export default Navbar
