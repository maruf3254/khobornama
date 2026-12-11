import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiCalendar,
  FiShare2,
  FiUser
} from 'react-icons/fi'
import { FaFacebookF, FaWhatsapp, FaLinkedinIn } from 'react-icons/fa'
import { toast } from 'react-toastify'

import { newsAPI } from '../services/api'
import NewsCard from '../components/NewsCard'

// ========================================
// Constants
// ========================================

const SITE_NAME = 'খবরনামা'
const SITE_URL = 'https://khobornama.com'
const DEFAULT_IMAGE = 'https://i.imgur.com/Xkp2QhW.png'
const FOOTER_IMAGE = 'https://i.imgur.com/P3ioSsN.png'

// ========================================
// Category Labels
// ========================================

const CATEGORY_LABELS = {
  national: 'জাতীয়',
  politics: 'রাজনীতি',
  economy: 'অর্থনীতি',
  international: 'আন্তর্জাতিক',
  country: 'সারাদেশ',
  sports: 'খেলাধুলা',
  religion: 'ধর্ম',
  health: 'স্বাস্থ্য',
  video: 'ভিডিও',
  column: 'কলাম',
  feature: 'ফিচার',
  opinion: 'মতামত',
  literature: 'সাহিত্য',
  'law-court': 'আইন ও আদালত',
  law: 'আইন ও আদালত',
  education: 'শিক্ষা ও শিক্ষাঙ্গন',
  entertainment: 'বিনোদন',
  agriculture: 'কৃষি',
  expatriates: 'প্রবাস',
  lifestyle: 'লাইফস্টাইল',
  others: 'অন্যান্য'
}

const getCategoryName = category => {
  if (!category) return 'অন্যান্য'

  return CATEGORY_LABELS[String(category).toLowerCase()] || category
}

// ========================================
// Date & Number Helpers
// ========================================

const formatBanglaDate = date => {
  if (!date) return ''

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return ''

  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka'
  }).format(parsed)
}

const formatBanglaNumber = value => {
  return Number(value || 0).toLocaleString('bn-BD')
}

// ========================================
// API Response Helpers
// ========================================

const getNewsArray = response => {
  const data = response?.data?.data

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.news)) return data.news
  if (Array.isArray(data?.articles)) return data.articles
  if (Array.isArray(data?.items)) return data.items

  return []
}

const getNewsData = response => {
  const data = response?.data?.data

  return data?.news || data?.article || data || null
}

// ========================================
// SEO Metadata Helpers
// ========================================

const updateMetaTag = (attribute, key, content) => {
  if (!content) return

  let element = document.querySelector(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

const updateLinkTag = (rel, href) => {
  let element = document.querySelector(`link[rel="${rel}"]`)

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

const updateArticleSEO = news => {
  if (!news) return

  const title = news.title || SITE_NAME

  const description = (news.summary || news.title || 'খবরনামা — সময়ের সত্য কথন')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, 200)

  const image = news.image || DEFAULT_IMAGE
  const url = `${SITE_URL}/news/${news.slug}`

  document.title = `${title} | ${SITE_NAME}`

  updateMetaTag('name', 'description', description)
  updateMetaTag('name', 'robots', 'index, follow')

  updateMetaTag('property', 'og:type', 'article')
  updateMetaTag('property', 'og:site_name', SITE_NAME)
  updateMetaTag('property', 'og:title', title)
  updateMetaTag('property', 'og:description', description)
  updateMetaTag('property', 'og:image', image)
  updateMetaTag('property', 'og:image:secure_url', image)
  updateMetaTag('property', 'og:image:alt', title)
  updateMetaTag('property', 'og:url', url)
  updateMetaTag('property', 'og:locale', 'bn_BD')

  if (news.publishedAt) {
    updateMetaTag('property', 'article:published_time', news.publishedAt)
  }

  updateMetaTag('property', 'article:section', getCategoryName(news.category))

  updateMetaTag('name', 'twitter:card', 'summary_large_image')
  updateMetaTag('name', 'twitter:title', title)
  updateMetaTag('name', 'twitter:description', description)
  updateMetaTag('name', 'twitter:image', image)

  updateLinkTag('canonical', url)
}

// ========================================
// Article Skeleton
// ========================================

const ArticleSkeleton = () => (
  <main className='min-h-screen bg-white'>
    <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
        <div className='lg:col-span-8 space-y-6'>
          <div className='h-4 w-24 bg-black/10 animate-pulse' />

          <div className='space-y-3'>
            <div className='h-10 sm:h-14 bg-black/10 animate-pulse' />
            <div className='h-10 sm:h-14 w-4/5 bg-black/10 animate-pulse' />
          </div>

          <div className='h-4 w-3/4 bg-black/10 animate-pulse' />

          <div className='flex gap-4 py-5 border-y border-black/10'>
            <div className='h-4 w-24 bg-black/10 animate-pulse' />
            <div className='h-4 w-20 bg-black/10 animate-pulse' />
          </div>

          <div className='aspect-[16/9] bg-black/10 animate-pulse' />

          <div className='space-y-4 pt-5'>
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className='h-5 bg-black/10 animate-pulse'
                style={{
                  width: `${95 - (i % 4) * 10}%`
                }}
              />
            ))}
          </div>
        </div>

        <aside className='lg:col-span-4 space-y-5'>
          <div className='aspect-[4/3] bg-black/10 animate-pulse' />
          <div className='h-80 bg-black/10 animate-pulse' />
        </aside>
      </div>
    </div>
  </main>
)

// ========================================
// Latest News Sidebar
// ========================================

const LatestNewsSidebar = ({ news }) => (
  <section className='bg-white border border-[#202020]/10 p-4 sm:p-5'>
    <div className='flex items-center justify-between gap-3 pb-3 mb-2 border-b border-[#202020]/15'>
      <h2 className='text-[22px] font-bold text-[#202020]'>সর্বশেষ সংবাদ</h2>

      <Link
        to='/latest'
        className='text-sm font-semibold text-[#34483C] hover:text-[#202020] whitespace-nowrap'
      >
        সব খবর <FiArrowUpRight className='inline' />
      </Link>
    </div>

    {news.length > 0 ? (
      <div className='divide-y divide-[#202020]/10'>
        {news.map(item => (
          <Link
            key={item._id}
            to={`/news/${item.slug}`}
            className='group flex items-center gap-3 py-3 first:pt-2 last:pb-1'
          >
            <div className='min-w-0 flex-1'>
              <h3 className='text-base font-semibold leading-6 text-[#202020] line-clamp-3 group-hover:text-[#34483C] transition-colors'>
                {item.title}
              </h3>

              <span className='block text-[13px] text-[#88827A] mt-1'>
                {formatBanglaDate(item.publishedAt || item.createdAt)}
              </span>
            </div>

            {item.image && (
              <img
                src={item.image}
                alt={item.title || ''}
                loading='lazy'
                decoding='async'
                className='w-[76px] h-[62px] object-cover shrink-0 bg-[#E4E1DC]'
              />
            )}
          </Link>
        ))}
      </div>
    ) : (
      <p className='text-base text-[#77736D] py-5'>
        এই মুহূর্তে নতুন কোনো সংবাদ পাওয়া যায়নি।
      </p>
    )}
  </section>
)

// ========================================
// Social Share Section
// ========================================

const ArticleShare = ({ news }) => {
  if (!news) return null

  const shareUrl = `${SITE_URL}/news/${news.slug}`

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: news.title,
          text: news.summary || news.title,
          url: shareUrl
        })
      } else {
        await navigator.clipboard.writeText(shareUrl)
        toast.success('সংবাদের লিংক কপি করা হয়েছে।')
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareUrl)
          toast.success('সংবাদের লিংক কপি করা হয়েছে।')
        } catch {
          toast.error('লিংক শেয়ার করা যায়নি।')
        }
      }
    }
  }

  const encodedUrl = encodeURIComponent(shareUrl)

  const encodedText = encodeURIComponent(`${news.title}\n${shareUrl}`)

  return (
    <div className='mt-10 py-7 border-y border-[#202020]/15'>
      <div className='flex flex-col sm:flex-row items-center justify-between gap-5'>
        <div className='text-center sm:text-left'>
          {/* <p className='text-lg font-bold text-[#202020]'>খবরনামা</p>

          <p className='text-xs text-[#77736D] mt-1'>সময়ের সত্য কথন</p> */}
        </div>

        <div className='flex flex-wrap items-center justify-center gap-2'>
          {/* Facebook */}
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target='_blank'
            rel='noopener noreferrer'
            aria-label='Share on Facebook'
            className='inline-flex items-center gap-2 px-4 py-3 bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#1665CC] transition-colors'
          >
            <FaFacebookF size={16} />
            Facebook
          </a>

          {/* WhatsApp */}
          <a
            href={`https://api.whatsapp.com/send?text=${encodedText}`}
            target='_blank'
            rel='noopener noreferrer'
            aria-label='Share on WhatsApp'
            className='inline-flex items-center gap-2 px-4 py-3 bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1EBA59] transition-colors'
          >
            <FaWhatsapp size={18} />
            WhatsApp
          </a>

          {/* LinkedIn */}
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target='_blank'
            rel='noopener noreferrer'
            aria-label='Share on LinkedIn'
            className='inline-flex items-center gap-2 px-4 py-3 bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#084F96] transition-colors'
          >
            <FaLinkedinIn size={17} />
            LinkedIn
          </a>

          {/* Native Share / Copy */}
          <button
            type='button'
            onClick={handleShare}
            className='inline-flex items-center gap-2 px-4 py-3 bg-[#34483C] text-white text-sm font-semibold hover:bg-[#202020] transition-colors'
          >
            <FiShare2 size={16} />
            শেয়ার
          </button>
        </div>
      </div>
    </div>
  )
}

// ========================================
// News Detail
// ========================================

const NewsDetail = () => {
  const { slug } = useParams()

  const [news, setNews] = useState(null)
  const [relatedNews, setRelatedNews] = useState([])
  const [latestNews, setLatestNews] = useState([])
  const [loading, setLoading] = useState(true)

  // ======================================
  // Fetch Article + Sidebar
  // ======================================

  useEffect(() => {
    let active = true

    const fetchNews = async () => {
      setLoading(true)
      setNews(null)
      setRelatedNews([])
      setLatestNews([])

      try {
        const response = await newsAPI.getBySlug(slug)
        const newsData = getNewsData(response)

        if (!newsData || !newsData._id) {
          throw new Error('সংবাদ পাওয়া যায়নি')
        }

        if (!active) return

        setNews(newsData)
        updateArticleSEO(newsData)

        const [relatedResult, latestResult] = await Promise.allSettled([
          newsAPI.getRelated(newsData._id),
          newsAPI.getAll({
            page: 1,
            limit: 8,
            sort: 'latest'
          })
        ])

        if (!active) return

        if (relatedResult.status === 'fulfilled') {
          const related = getNewsArray(relatedResult.value)

          setRelatedNews(
            related.filter(item => item._id !== newsData._id).slice(0, 6)
          )
        }

        if (latestResult.status === 'fulfilled') {
          const latest = getNewsArray(latestResult.value)

          setLatestNews(
            latest.filter(item => item._id !== newsData._id).slice(0, 5)
          )
        }
      } catch (error) {
        console.error('সংবাদ লোড করতে সমস্যা:', error)

        if (active) {
          setNews(null)
          toast.error('সংবাদটি লোড করা যায়নি। আবার চেষ্টা করুন।')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchNews()

    return () => {
      active = false
    }
  }, [slug])

  // ======================================
  // Loading
  // ======================================

  if (loading) return <ArticleSkeleton />

  // ======================================
  // Not Found
  // ======================================

  if (!news) {
    return (
      <main className='min-h-[65vh] flex items-center justify-center px-4 bg-white'>
        <div className='text-center max-w-lg'>
          <p className='text-xs font-bold tracking-[0.2em] text-[#34483C] mb-4'>
            ৪০৪ — সংবাদ পাওয়া যায়নি
          </p>

          <h1 className='text-2xl sm:text-4xl font-bold text-[#202020]'>
            দুঃখিত, সংবাদটি পাওয়া যায়নি।
          </h1>

          <p className='text-sm sm:text-base text-[#77736D] mt-4'>
            সংবাদটি সরিয়ে ফেলা হয়ে থাকতে পারে অথবা লিংকটি ভুল হতে পারে।
          </p>

          <Link
            to='/'
            className='inline-flex items-center gap-2 mt-7 px-6 py-3 bg-[#34483C] text-white text-sm font-semibold hover:bg-[#202020] transition-colors'
          >
            <FiArrowLeft />
            প্রচ্ছদে ফিরে যান
          </Link>
        </div>
      </main>
    )
  }

  // ======================================
  // Article Data
  // ======================================

  const articleDate = formatBanglaDate(news.publishedAt || news.createdAt)

  const category = getCategoryName(news.category)

  // ======================================
  // Render
  // ======================================

  return (
    <main className='min-h-screen bg-white text-[#202020]'>
      {/* Top Navigation */}

      <div className='bg-white border-b border-[#202020]/10'>
        <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between py-3'>
            <Link
              to='/'
              className='inline-flex items-center gap-2 text-sm font-semibold text-[#34483C] hover:text-[#202020] transition-colors'
            >
              <FiArrowLeft />
              প্রচ্ছদ
            </Link>

            <span className='text-xs font-semibold text-[#77736D]'>
              খবরনামা / {category}
            </span>
          </div>
        </div>
      </div>

      <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start'>
          {/* ==================================
              Main Article
          ================================== */}

          <article className='min-w-0 lg:col-span-8'>
            {/* Category */}

            <Link
              to={`/category/${news.category}`}
              className='inline-flex items-center gap-2 text-xs font-bold text-[#34483C] border-y border-[#34483C]/30 py-2 mb-5 hover:border-[#34483C] transition-colors'
            >
              {category}
              <FiArrowUpRight />
            </Link>

            {/* Title */}

            <h1 className='text-[26px] leading-[1.4] sm:text-3xl md:text-[38px] lg:text-[42px] xl:text-[46px] lg:leading-[1.25] font-bold tracking-tight'>
              {news.title}
            </h1>

            {/* Summary */}

            {news.summary && (
              <p className='text-[18px] sm:text-[20px] leading-[1.9] text-[#202020]/65 mt-5'>
                {news.summary}
              </p>
            )}

            {/* Featured Image */}

            {news.image && (
              <figure className='mt-7 sm:mt-9'>
                <div className='overflow-hidden bg-[#E4E1DC]'>
                  <img
                    src={news.image}
                    alt={news.title}
                    fetchPriority='high'
                    decoding='async'
                    className='w-full max-h-[620px] object-cover'
                  />
                </div>
              </figure>
            )}

            {/* Article Information */}

            <div className='mt-7 py-4 border-y border-[#202020]/15'>
              <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                {/* Editor Information */}

                {news.author?._id ? (
                  <Link
                    to={`/author/${news.author._id}`}
                    className='flex items-center gap-3 min-w-0 group'
                    title={`${news.author.name || 'খবরনামা ডেস্ক'}-এর সব সংবাদ`}
                  >
                    <div className='w-11 h-11 rounded-full overflow-hidden bg-[#34483C]/10 flex items-center justify-center shrink-0'>
                      {news.author.avatar ? (
                        <img
                          src={news.author.avatar}
                          alt={news.author.name || 'লেখক'}
                          className='w-full h-full object-cover'
                        />
                      ) : (
                        <FiUser size={20} className='text-[#34483C]' />
                      )}
                    </div>

                    <div className='min-w-0'>
                      <p className='text-sm font-bold text-[#202020] truncate group-hover:text-[#34483C] transition-colors'>
                        {news.author.name || 'খবরনামা ডেস্ক'}
                        <FiArrowUpRight className='inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity' />
                      </p>

                      <p className='text-xs text-[#88827A] mt-0.5'>
                        {news.author.role === 'admin'
                          ? 'সম্পাদক'
                          : news.author.role === 'sub-editor'
                          ? 'সহ-সম্পাদক'
                          : 'খবরনামা'}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className='flex items-center gap-3 min-w-0'>
                    <div className='w-11 h-11 rounded-full bg-[#34483C]/10 flex items-center justify-center shrink-0'>
                      <FiUser size={20} className='text-[#34483C]' />
                    </div>

                    <div>
                      <p className='text-sm font-bold text-[#202020]'>
                        খবরনামা ডেস্ক
                      </p>
                      <p className='text-xs text-[#88827A] mt-0.5'>খবরনামা</p>
                    </div>
                  </div>
                )}

                {/* Published Date */}

                {articleDate && (
                  <div className='flex items-center gap-2 text-xs sm:text-sm text-[#77736D] shrink-0'>
                    <FiCalendar size={16} className='text-[#34483C]' />
                    <span>{articleDate}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Article Content */}

            <div className='mt-8 sm:mt-10'>
              <div
                className='
                  prose prose-lg max-w-none
                  prose-headings:text-[#202020]
                  prose-headings:font-bold
                  prose-headings:leading-snug
                  prose-p:text-[#303030]
                  prose-p:leading-[2]
                  prose-p:text-[18px]
                  sm:prose-p:text-[20px]
                  prose-a:text-[#34483C]
                  prose-a:underline
                  prose-strong:text-[#202020]
                  prose-blockquote:border-l-[#34483C]
                  prose-blockquote:text-[#34483C]
                  prose-img:rounded-sm
                  prose-li:text-[#303030]
                  prose-hr:border-[#202020]/15
                  prose-figure:my-8
                '
                dangerouslySetInnerHTML={{
                  __html: news.content || ''
                }}
              />
            </div>

            {/* Tags */}

            {Array.isArray(news.tags) && news.tags.length > 0 && (
              <div className='mt-10 pt-7 border-t border-[#202020]/15'>
                <h3 className='text-xs font-bold text-[#34483C] mb-4'>
                  সম্পর্কিত বিষয়
                </h3>

                <div className='flex flex-wrap gap-2'>
                  {news.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className='px-3 py-2 bg-white border border-[#202020]/10 text-sm text-[#555] hover:border-[#34483C]/40 transition-colors'
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Share Section */}

            <ArticleShare news={news} />

            {/* Article Footer Image */}

            <div className='mt-8 pt-6 border-t border-[#202020]/10'>
              <img
                src={FOOTER_IMAGE}
                alt='খবরনামা'
                loading='lazy'
                decoding='async'
                className='block w-full h-auto object-contain'
              />
            </div>
          </article>

          {/* ==================================
              Sidebar
          ================================== */}

          <aside className='lg:col-span-4 min-w-0 space-y-6 lg:sticky lg:top-6'>
            {/* Advertisement */}

            <section
              aria-label='বিজ্ঞাপন'
              className='bg-white border border-[#202020]/10 p-3'
            >
              <div className='flex items-center justify-between mb-2'>
                <span className='text-[10px] font-semibold tracking-wider text-[#77736D]'>
                  বিজ্ঞাপন
                </span>

                <span className='text-[10px] text-[#A09A91]'>
                  ADVERTISEMENT
                </span>
              </div>

              <a
                href='https://xisly.net'
                target='_blank'
                rel='noopener noreferrer sponsored'
                aria-label='Visit Xisly'
                className='block overflow-hidden'
              >
                <img
                  src='https://i.imgur.com/LI8Txf7.png'
                  alt='Xisly Web Development Agency'
                  loading='lazy'
                  decoding='async'
                  className='w-full h-auto object-contain hover:scale-[1.02] transition-transform duration-300'
                />
              </a>
            </section>

            {/* Latest News */}

            <LatestNewsSidebar news={latestNews} />
          </aside>
        </div>

        {/* ==================================
            Related News
        ================================== */}

        {relatedNews.length > 0 && (
          <section className='mt-14 sm:mt-20 pt-9 border-t border-[#202020]/20'>
            <div className='flex items-end justify-between gap-4 mb-7'>
              <div>
                <p className='text-xs font-bold text-[#34483C] mb-2'>
                  আরও পড়ুন
                </p>

                <h2 className='text-2xl sm:text-3xl font-bold'>
                  সম্পর্কিত সংবাদ
                </h2>
              </div>

              <Link
                to='/latest'
                className='hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-[#34483C] hover:text-[#202020]'
              >
                সব সংবাদ
                <FiArrowUpRight />
              </Link>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7'>
              {relatedNews.map(item => (
                <NewsCard key={item._id} news={item} variant='default' />
              ))}
            </div>

            <Link
              to='/latest'
              className='sm:hidden flex items-center justify-center gap-2 mt-7 py-3 border border-[#34483C]/30 text-[#34483C] font-semibold text-sm'
            >
              সব সংবাদ দেখুন
              <FiArrowUpRight />
            </Link>
          </section>
        )}
      </div>
    </main>
  )
}

export default NewsDetail
