// import { useEffect, useState } from 'react'
// import { useSearchParams, Link } from 'react-router-dom'
// import {
//   FiArrowRight,
//   FiTrendingUp,
//   FiClock,
//   FiGlobe,
//   FiActivity,
//   FiLayers,
//   FiSearch
// } from 'react-icons/fi'

// import { newsAPI } from '../services/api'
// import NewsCard from '../components/NewsCard'
// import LatestNewsCard from '../components/LatestNewsCard'

// // ========================================
// // Helpers
// // ========================================

// const getNewsArray = response => {
//   const data = response?.data?.data

//   if (Array.isArray(data)) return data
//   if (Array.isArray(data?.news)) return data.news
//   if (Array.isArray(data?.articles)) return data.articles

//   return []
// }

// const uniqueNews = news => {
//   const seen = new Set()

//   return news.filter(item => {
//     const id = item?._id

//     if (!id || seen.has(String(id))) return false

//     seen.add(String(id))
//     return true
//   })
// }

// const filterNews = (news, excludedIds = []) => {
//   const excluded = new Set(excludedIds.map(String))

//   return uniqueNews(news).filter(item => !excluded.has(String(item._id)))
// }

// // ========================================
// // Advertisement Configuration
// // ========================================

// const advertisements = [
//   {
//     id: 1,
//     image: 'https://i.imgur.com/hdoCmkD.png',
//     website: 'https://xisly.net',
//     alt: 'বিজ্ঞাপন'
//   },
//   {
//     id: 2,
//     image: 'https://i.imgur.com/NHlCgZd.png',
//     website: 'https://xisly.net',
//     alt: 'বিজ্ঞাপন'
//   },
//   {
//     id: 3,
//     image: 'https://i.imgur.com/IoQrwUk.png',
//     website: 'https://xisly.net',
//     alt: 'বিজ্ঞাপন'
//   }
// ]

// // ========================================
// // Advertisement Banner
// // ========================================

// const Advertisement = ({ ad, className = '' }) => (
//   <a
//     href={ad.website}
//     target='_blank'
//     rel='noopener noreferrer sponsored'
//     aria-label={ad.alt}
//     className={`block w-full overflow-hidden ${className}`}
//   >
//     <img
//       src={ad.image}
//       alt={ad.alt}
//       loading='lazy'
//       className='block w-full h-auto object-contain hover:opacity-95 transition-opacity duration-300'
//     />
//   </a>
// )

// // ========================================
// // Skeleton
// // ========================================

// const NewsSkeleton = ({ variant = 'default' }) => {
//   if (variant === 'horizontal') {
//     return (
//       <div className='flex gap-4 animate-pulse'>
//         <div className='w-28 sm:w-36 aspect-[4/3] shrink-0 bg-[#202020]/10 rounded-sm' />

//         <div className='flex-1 space-y-3 py-2'>
//           <div className='h-3 w-1/3 bg-[#202020]/10 rounded' />
//           <div className='h-5 w-full bg-[#202020]/10 rounded' />
//           <div className='h-5 w-4/5 bg-[#202020]/10 rounded' />
//           <div className='h-3 w-1/2 bg-[#202020]/10 rounded' />
//         </div>
//       </div>
//     )
//   }

//   if (variant === 'featured') {
//     return (
//       <div className='animate-pulse'>
//         <div className='h-[300px] sm:h-[400px] lg:h-[460px] bg-[#202020]/10 rounded-sm' />

//         <div className='space-y-3 mt-5'>
//           <div className='h-5 w-1/4 bg-[#202020]/10 rounded' />
//           <div className='h-8 w-full bg-[#202020]/10 rounded' />
//           <div className='h-5 w-4/5 bg-[#202020]/10 rounded' />
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className='bg-white border border-[#202020]/5 overflow-hidden animate-pulse'>
//       <div className='aspect-[16/10] bg-[#202020]/10' />

//       <div className='p-5 space-y-4'>
//         <div className='h-4 w-1/3 bg-[#202020]/10 rounded' />
//         <div className='h-5 w-full bg-[#202020]/10 rounded' />
//         <div className='h-5 w-4/5 bg-[#202020]/10 rounded' />
//         <div className='h-3 w-1/2 bg-[#202020]/10 rounded' />
//       </div>
//     </div>
//   )
// }

// // ========================================
// // Section Heading
// // ========================================

// const SectionHeading = ({
//   title,
//   icon: Icon,
//   link,
//   linkText = 'সব সংবাদ দেখুন'
// }) => (
//   <div className='flex items-center justify-between border-b border-[#202020]/15 pb-4 mb-7'>
//     <div className='flex items-center gap-3 min-w-0'>
//       {Icon && <Icon size={22} className='text-[#34483C] shrink-0' />}

//       <h2 className='text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight'>
//         {title}
//       </h2>
//     </div>

//     {link && (
//       <Link
//         to={link}
//         className='flex items-center gap-2 text-sm lg:text-base font-semibold text-[#34483C] hover:underline shrink-0'
//       >
//         <span className='hidden sm:inline'>{linkText}</span>
//         <FiArrowRight size={18} />
//       </Link>
//     )}
//   </div>
// )

// // ========================================
// // Empty State
// // ========================================

// const EmptyNews = ({ message = 'এই মুহূর্তে কোনো সংবাদ পাওয়া যায়নি।' }) => (
//   <div className='bg-[#F8F7F4] border border-[#202020]/5 py-12 px-5 text-center'>
//     <FiSearch size={27} className='mx-auto mb-3 text-[#34483C]/40' />

//     <p className='text-base text-[#202020]/60'>{message}</p>
//   </div>
// )

// // ========================================
// // News Section
// // ========================================

// const NewsSection = ({
//   title,
//   icon,
//   news,
//   loading,
//   category,
//   columns = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
//   limit = 4
// }) => {
//   const items = uniqueNews(news).slice(0, limit)

//   return (
//     <section className='mb-16'>
//       <SectionHeading
//         title={title}
//         icon={icon}
//         link={category ? `/category/${category}` : undefined}
//       />

//       {loading ? (
//         <div className={`grid ${columns} gap-7 lg:gap-8`}>
//           {Array.from({ length: limit }).map((_, index) => (
//             <NewsSkeleton key={index} />
//           ))}
//         </div>
//       ) : items.length === 0 ? (
//         <EmptyNews />
//       ) : (
//         <div className={`grid ${columns} gap-7 lg:gap-8`}>
//           {items.map(item => (
//             <NewsCard key={item._id} news={item} />
//           ))}
//         </div>
//       )}
//     </section>
//   )
// }

// // ========================================
// // Category Configuration
// // ========================================

// const CATEGORY_SECTIONS = [
//   {
//     category: 'politics',
//     title: 'রাজনীতি',
//     icon: FiActivity
//   },
//   {
//     category: 'economy',
//     title: 'অর্থনীতি',
//     icon: FiTrendingUp
//   },
//   {
//     category: 'international',
//     title: 'আন্তর্জাতিক',
//     icon: FiGlobe
//   },
//   {
//     category: 'sports',
//     title: 'খেলাধুলা',
//     icon: FiActivity
//   }
// ]

// // ========================================
// // Home Component
// // ========================================

// const Home = () => {
//   const [searchParams] = useSearchParams()

//   const [featuredNews, setFeaturedNews] = useState([])
//   const [latestNews, setLatestNews] = useState([])
//   const [trendingNews, setTrendingNews] = useState([])
//   const [categoryNews, setCategoryNews] = useState({})
// console.log(trendingNews)
//   const [loading, setLoading] = useState(true)
//   const [categoryLoading, setCategoryLoading] = useState(true)

//   const searchQuery = searchParams.get('search')?.trim() || ''

//   // ======================================
//   // Fetch Home News
//   // ======================================

//   useEffect(() => {
//     let active = true

//     const fetchNews = async () => {
//       setLoading(true)

//       try {
//         if (searchQuery) {
//           const response = await newsAPI.getAll({
//             search: searchQuery,
//             limit: 20
//           })

//           if (!active) return

//           setLatestNews(uniqueNews(getNewsArray(response)))

//           setFeaturedNews([])
//           setTrendingNews([])
//           setCategoryNews({})

//           return
//         }

//         const results = await Promise.allSettled([
//           newsAPI.getFeatured(4),
//           newsAPI.getAll({
//             limit: 30,
//             sort: 'latest'
//           }),
//           newsAPI.getTrending(20)
//         ])

//         if (!active) return

//         const featured =
//           results[0].status === 'fulfilled'
//             ? uniqueNews(getNewsArray(results[0].value))
//             : []

//         const allLatest =
//           results[1].status === 'fulfilled'
//             ? uniqueNews(getNewsArray(results[1].value))
//             : []

//         const allTrending =
//           results[2].status === 'fulfilled'
//             ? uniqueNews(getNewsArray(results[2].value))
//             : []

//         // Exclude Featured from Latest
//         const featuredIds = featured.map(news => String(news._id))

//         const filteredLatest = filterNews(allLatest, featuredIds).slice(0, 24)

//         // Exclude Featured and Latest from Trending
//         const latestIds = filteredLatest.map(news => String(news._id))

//         const filteredTrending = filterNews(allTrending, [
//           ...featuredIds,
//           ...latestIds
//         ]).slice(0, 5)

//         setFeaturedNews(featured)
//         setLatestNews(filteredLatest)
//         setTrendingNews(filteredTrending)
//       } catch (error) {
//         console.error('Home news error:', error)
//       } finally {
//         if (active) setLoading(false)
//       }
//     }

//     fetchNews()

//     return () => {
//       active = false
//     }
//   }, [searchQuery])

//   // ======================================
//   // Fetch Category News
//   // ======================================

//   useEffect(() => {
//     let active = true

//     const fetchCategories = async () => {
//       if (searchQuery) {
//         setCategoryLoading(false)
//         return
//       }

//       setCategoryLoading(true)

//       const results = await Promise.all(
//         CATEGORY_SECTIONS.map(async section => {
//           try {
//             const response = await newsAPI.getByCategory(section.category, {
//               limit: 4,
//               sort: 'latest'
//             })

//             return {
//               category: section.category,
//               news: uniqueNews(getNewsArray(response))
//             }
//           } catch (error) {
//             console.error(`Failed to load ${section.category}:`, error)

//             return {
//               category: section.category,
//               news: []
//             }
//           }
//         })
//       )

//       if (!active) return

//       const updatedCategories = {}

//       results.forEach(result => {
//         updatedCategories[result.category] = result.news
//       })

//       setCategoryNews(updatedCategories)
//       setCategoryLoading(false)
//     }

//     fetchCategories()

//     return () => {
//       active = false
//     }
//   }, [searchQuery])

//   // ======================================
//   // Search Results
//   // ======================================

//   if (searchQuery) {
//     return (
//       <main className='min-h-screen bg-white text-[#202020]'>
//         <div className='max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14'>
//           <SectionHeading title='অনুসন্ধানের ফলাফল' icon={FiSearch} />

//           <p className='text-base lg:text-lg text-[#202020]/60 mb-9'>
//             "{searchQuery}" এর জন্য পাওয়া সংবাদসমূহ
//           </p>

//           {loading ? (
//             <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
//               {Array.from({ length: 24 }).map((_, index) => (
//                 <NewsSkeleton key={index} variant='horizontal' />
//               ))}
//             </div>
//           ) : latestNews.length === 0 ? (
//             <EmptyNews message='কোনো সংবাদ পাওয়া যায়নি। অন্য শব্দ দিয়ে আবার অনুসন্ধান করুন।' />
//           ) : (
//             <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
//               {latestNews.slice(0, 24).map(news => (
//                 <LatestNewsCard key={news._id} news={news} />
//               ))}
//             </div>
//           )}
//         </div>
//       </main>
//     )
//   }

//   // ======================================
//   // Main Home Page
//   // ======================================

//   return (
//     <main className='min-h-screen bg-white text-[#202020]'>
//       <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12'>
//         {' '}
//         {/* Featured News */}
//         <section className='mb-12 lg:mb-14'>
//           <SectionHeading title='প্রধান সংবাদ' icon={FiLayers} />

//           {loading ? (
//             <div className='grid grid-cols-1 lg:grid-cols-5 gap-7 lg:gap-9'>
//               <div className='lg:col-span-3'>
//                 <NewsSkeleton variant='featured' />
//               </div>

//               <div className='lg:col-span-2 space-y-6'>
//                 {[1, 2, 3].map(item => (
//                   <NewsSkeleton key={item} variant='horizontal' />
//                 ))}
//               </div>
//             </div>
//           ) : featuredNews.length === 0 ? (
//             <EmptyNews message='কোনো প্রধান সংবাদ পাওয়া যায়নি।' />
//           ) : (
//             <div className='grid grid-cols-1 lg:grid-cols-5 gap-7 lg:gap-9'>
//               <div className='lg:col-span-3'>
//                 <NewsCard news={featuredNews[0]} variant='featured' />
//               </div>

//               <div className='lg:col-span-2 flex flex-col gap-5'>
//                 {featuredNews.slice(1).map(news => (
//                   <div
//                     key={news._id}
//                     className='border-b border-[#202020]/15 pb-5 last:border-0'
//                   >
//                     <NewsCard news={news} variant='horizontal' />
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </section>
//         {/* Advertisement 1 */}
//         <div className='mb-12 lg:mb-14'>
//           <Advertisement ad={advertisements[0]} />
//         </div>
//         {/* Latest and Trending */}
//         <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-16'>
//           {/* Latest News */}

//           <section className='lg:col-span-8 min-w-0'>
//             <SectionHeading title='সর্বশেষ সংবাদ' icon={FiClock} />

//             {loading ? (
//               <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
//                 {Array.from({ length: 24 }).map((_, index) => (
//                   <NewsSkeleton key={index} variant='horizontal' />
//                 ))}
//               </div>
//             ) : latestNews.length === 0 ? (
//               <EmptyNews />
//             ) : (
//               <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
//                 {latestNews.slice(0, 24).map(news => (
//                   <LatestNewsCard key={news._id} news={news} />
//                 ))}
//               </div>
//             )}
//             {/* Advertisement 2 */}

//             <div className='mt-4'>
//               <Advertisement ad={advertisements[1]} />
//             </div>
//           </section>

//           {/* Trending News */}

//           <aside className='lg:col-span-4 min-w-0'>
//             <div className='lg:sticky lg:top-24'>
//               <SectionHeading title='জনপ্রিয় সংবাদ' icon={FiTrendingUp} />

//               <div className='bg-[#fff] border border-[#202020]/5 p-5 sm:p-6'>
//                 {loading ? (
//                   <div className='space-y-6'>
//                     {Array.from({ length: 5 }).map((_, index) => (
//                       <NewsSkeleton key={index} variant='horizontal' />
//                     ))}
//                   </div>
//                 ) : trendingNews.length === 0 ? (
//                   <EmptyNews message='জনপ্রিয় সংবাদ পাওয়া যায়নি।' />
//                 ) : (
//                   <div className='divide-y divide-[#202020]/10'>
//                     {trendingNews.map((news, index) => (
//                       <div
//                         key={news._id}
//                         className='flex gap-4 py-5 first:pt-0 last:pb-0'
//                       >
//                         {/* <span className='text-3xl lg:text-4xl font-bold text-[#34483C]/35 leading-none shrink-0'>
//                           {String(index + 1)
//                             .padStart(2, '0')
//                             .replace(
//                               /[0-9]/g,
//                               digit => '০১২৩৪৫৬৭৮৯'[Number(digit)]
//                             )}
//                         </span> */}

//                         <div className='flex-1 min-w-0'>
//                           <NewsCard news={news} variant='horizontal' />
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               {/* Editorial Box */}

//               <div className='mt-7 bg-[#34483C] text-white p-7 lg:p-8'>
//                 <h3 className='text-2xl lg:text-3xl font-bold leading-snug mb-4 text-white'>
//                   খবরের গভীরে, সত্যের সন্ধানে।
//                 </h3>

//                 <p className='text-base text-white/75 leading-relaxed'>
//                   দেশ ও বিশ্বের গুরুত্বপূর্ণ সংবাদ জানতে নিয়মিত চোখ রাখুন
//                   খবরনামায়।
//                 </p>
//               </div>
//             </div>
//           </aside>
//         </div>
//         {/* Category News Sections */}
//         {CATEGORY_SECTIONS.map(section => (
//           <NewsSection
//             key={section.category}
//             title={section.title}
//             icon={section.icon}
//             category={section.category}
//             news={categoryNews[section.category] || []}
//             loading={categoryLoading}
//             limit={4}
//           />
//         ))}
//         {/* Advertisement 3 */}
//         <div className='mb-14 lg:mb-16'>
//           <Advertisement ad={advertisements[2]} />
//         </div>
//         {/* More News Categories */}
//         <section className='mb-14'>
//           <div className='bg-[#34483C] text-white p-7 sm:p-10 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-7'>
//             <div>
//               <h2 className='text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 text-white'>
//                 আরও সংবাদ পড়ুন
//               </h2>

//               <p className='text-base lg:text-lg text-white/70'>
//                 আপনার পছন্দের বিভাগ থেকে সর্বশেষ সংবাদ জেনে নিন।
//               </p>
//             </div>

//             <Link
//               to='/category/national'
//               className='inline-flex items-center justify-center gap-3 px-7 py-4 bg-[#F8F7F4] text-[#34483C] text-base font-bold hover:bg-white transition-colors shrink-0'
//             >
//               সব সংবাদ দেখুন
//               <FiArrowRight size={19} />
//             </Link>
//           </div>
//         </section>
//       </div>
//     </main>
//   )
// }

// export default Home

import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  FiArrowRight,
  FiTrendingUp,
  FiClock,
  FiGlobe,
  FiActivity,
  FiLayers,
  FiSearch
} from 'react-icons/fi'

import { newsAPI } from '../services/api'
import NewsCard from '../components/NewsCard'
import LatestNewsCard from '../components/LatestNewsCard'

// ========================================
// Helpers
// ========================================

const getNewsArray = response => {
  const data = response?.data?.data

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.news)) return data.news
  if (Array.isArray(data?.articles)) return data.articles

  return []
}

const uniqueNews = news => {
  const seen = new Set()

  return news.filter(item => {
    const id = item?._id

    if (!id || seen.has(String(id))) return false

    seen.add(String(id))
    return true
  })
}

const filterNews = (news, excludedIds = []) => {
  const excluded = new Set(excludedIds.map(String))

  return uniqueNews(news).filter(item => !excluded.has(String(item._id)))
}

// ========================================
// Advertisement Configuration
// ========================================

const advertisements = [
  {
    id: 1,
    image: 'https://i.imgur.com/hdoCmkD.png',
    website: 'https://xisly.net',
    alt: 'বিজ্ঞাপন'
  },
  {
    id: 2,
    image: 'https://i.imgur.com/NHlCgZd.png',
    website: 'https://xisly.net',
    alt: 'বিজ্ঞাপন'
  },
  {
    id: 3,
    image: 'https://i.imgur.com/IoQrwUk.png',
    website: 'https://xisly.net',
    alt: 'বিজ্ঞাপন'
  }
]

// ========================================
// Advertisement Component
// ========================================

const Advertisement = ({ ad, className = '' }) => {
  if (!ad) return null

  return (
    <a
      href={ad.website}
      target='_blank'
      rel='noopener noreferrer sponsored'
      aria-label={ad.alt}
      className={`block w-full overflow-hidden ${className}`}
    >
      <img
        src={ad.image}
        alt={ad.alt}
        loading='lazy'
        className='block w-full h-auto object-contain hover:opacity-95 transition-opacity duration-300'
      />
    </a>
  )
}

// ========================================
// Skeleton
// ========================================

const NewsSkeleton = ({ variant = 'default' }) => {
  if (variant === 'horizontal') {
    return (
      <div className='flex items-center gap-3 animate-pulse'>
        <div className='w-24 sm:w-28 aspect-[4/3] shrink-0 bg-[#202020]/10 rounded-sm' />

        <div className='flex-1 space-y-2'>
          <div className='h-4 w-full bg-[#202020]/10 rounded' />
          <div className='h-4 w-4/5 bg-[#202020]/10 rounded' />
          <div className='h-4 w-2/3 bg-[#202020]/10 rounded' />
        </div>
      </div>
    )
  }

  if (variant === 'featured') {
    return (
      <div className='animate-pulse'>
        <div className='h-[300px] sm:h-[400px] lg:h-[440px] bg-[#202020]/10 rounded-sm' />

        <div className='space-y-3 mt-5'>
          <div className='h-5 w-1/4 bg-[#202020]/10 rounded' />
          <div className='h-8 w-full bg-[#202020]/10 rounded' />
          <div className='h-5 w-4/5 bg-[#202020]/10 rounded' />
        </div>
      </div>
    )
  }

  return (
    <div className='bg-white border border-[#202020]/5 overflow-hidden animate-pulse'>
      <div className='aspect-[16/10] bg-[#202020]/10' />

      <div className='p-5 space-y-4'>
        <div className='h-4 w-1/3 bg-[#202020]/10 rounded' />
        <div className='h-5 w-full bg-[#202020]/10 rounded' />
        <div className='h-5 w-4/5 bg-[#202020]/10 rounded' />
        <div className='h-3 w-1/2 bg-[#202020]/10 rounded' />
      </div>
    </div>
  )
}

// ========================================
// Section Heading
// ========================================

const SectionHeading = ({
  title,
  icon: Icon,
  link,
  linkText = 'সব সংবাদ দেখুন'
}) => (
  <div className='flex items-center justify-between border-b border-[#202020]/15 pb-4 mb-7'>
    <div className='flex items-center gap-3 min-w-0'>
      {Icon && <Icon size={22} className='text-[#34483C] shrink-0' />}

      <h2 className='text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight'>
        {title}
      </h2>
    </div>

    {link && (
      <Link
        to={link}
        className='flex items-center gap-2 text-sm lg:text-base font-semibold text-[#34483C] hover:underline shrink-0'
      >
        <span className='hidden sm:inline'>{linkText}</span>
        <FiArrowRight size={18} />
      </Link>
    )}
  </div>
)

// ========================================
// Empty State
// ========================================

const EmptyNews = ({ message = 'এই মুহূর্তে কোনো সংবাদ পাওয়া যায়নি।' }) => (
  <div className='bg-[#F8F7F4] border border-[#202020]/5 py-12 px-5 text-center'>
    <FiSearch size={27} className='mx-auto mb-3 text-[#34483C]/40' />
    <p className='text-base text-[#202020]/60'>{message}</p>
  </div>
)

// ========================================
// Category News Section
// ========================================

const NewsSection = ({ title, icon, news, loading, category, limit = 4 }) => {
  const items = uniqueNews(news).slice(0, limit)

  return (
    <section className='mb-16'>
      <SectionHeading
        title={title}
        icon={icon}
        link={`/category/${category}`}
      />

      {loading ? (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8'>
          {Array.from({ length: limit }).map((_, index) => (
            <NewsSkeleton key={index} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyNews />
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8'>
          {items.map(item => (
            <NewsCard key={item._id} news={item} />
          ))}
        </div>
      )}
    </section>
  )
}

// ========================================
// Category Configuration
// ========================================

const CATEGORY_SECTIONS = [
  {
    category: 'politics',
    title: 'রাজনীতি',
    icon: FiActivity
  },
  {
    category: 'economy',
    title: 'অর্থনীতি',
    icon: FiTrendingUp
  },
  {
    category: 'international',
    title: 'আন্তর্জাতিক',
    icon: FiGlobe
  },
  {
    category: 'sports',
    title: 'খেলাধুলা',
    icon: FiActivity
  }
]

// ========================================
// Home Component
// ========================================

const Home = () => {
  const [searchParams] = useSearchParams()

  const [featuredNews, setFeaturedNews] = useState([])
  const [latestNews, setLatestNews] = useState([])
  const [popularNews, setPopularNews] = useState([])
  const [categoryNews, setCategoryNews] = useState({})

  const [loading, setLoading] = useState(true)
  const [categoryLoading, setCategoryLoading] = useState(true)

  const searchQuery = searchParams.get('search')?.trim() || ''

  // ======================================
  // Fetch Featured, Latest and Popular
  // ======================================

  useEffect(() => {
    let active = true

    const fetchNews = async () => {
      setLoading(true)

      try {
        // Search Results
        if (searchQuery) {
          const response = await newsAPI.getAll({
            search: searchQuery,
            limit: 24
          })

          if (!active) return

          setLatestNews(uniqueNews(getNewsArray(response)))
          setFeaturedNews([])
          setPopularNews([])
          setCategoryNews({})

          return
        }

        // Fetch all sections independently
        const results = await Promise.allSettled([
          newsAPI.getFeatured(4),
          newsAPI.getAll({ limit: 40 }),
          newsAPI.getPopular({ limit: 5 })
        ])

        if (!active) return

        // Featured
        const featured =
          results[0].status === 'fulfilled'
            ? uniqueNews(getNewsArray(results[0].value))
            : []

        // Latest
        const allLatest =
          results[1].status === 'fulfilled'
            ? uniqueNews(getNewsArray(results[1].value))
            : []

        // Popular
        const allPopular =
          results[2].status === 'fulfilled'
            ? uniqueNews(getNewsArray(results[2].value))
            : []

        // Exclude featured news from latest
        const featuredIds = featured.map(news => String(news._id))

        const filteredLatest = filterNews(allLatest, featuredIds).slice(0, 24)

        setFeaturedNews(featured)
        setLatestNews(filteredLatest)

        // Popular stays independent.
        // It can contain news also shown in Latest.
        setPopularNews(allPopular.slice(0, 5))

        // Log failed API requests
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            console.error(
              `Home API request ${index + 1} failed:`,
              result.reason
            )
          }
        })
      } catch (error) {
        console.error('Home news error:', error)
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchNews()

    return () => {
      active = false
    }
  }, [searchQuery])

  // ======================================
  // Fetch Category News
  // ======================================

  useEffect(() => {
    let active = true

    const fetchCategories = async () => {
      if (searchQuery) {
        setCategoryLoading(false)
        return
      }

      setCategoryLoading(true)

      const results = await Promise.all(
        CATEGORY_SECTIONS.map(async section => {
          try {
            const response = await newsAPI.getByCategory(section.category, {
              limit: 4
            })

            return {
              category: section.category,
              news: uniqueNews(getNewsArray(response))
            }
          } catch (error) {
            console.error(`Failed to load ${section.category}:`, error)

            return {
              category: section.category,
              news: []
            }
          }
        })
      )

      if (!active) return

      const updatedCategories = {}

      results.forEach(result => {
        updatedCategories[result.category] = result.news
      })

      setCategoryNews(updatedCategories)
      setCategoryLoading(false)
    }

    fetchCategories()

    return () => {
      active = false
    }
  }, [searchQuery])

  // ======================================
  // Search Results Page
  // ======================================

  if (searchQuery) {
    return (
      <main className='min-h-screen bg-white text-[#202020]'>
        <div className='max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14'>
          <SectionHeading title='অনুসন্ধানের ফলাফল' icon={FiSearch} />

          <p className='text-base lg:text-lg text-[#202020]/60 mb-9'>
            "{searchQuery}" এর জন্য পাওয়া সংবাদসমূহ
          </p>

          {loading ? (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
              {Array.from({ length: 12 }).map((_, index) => (
                <NewsSkeleton key={index} variant='horizontal' />
              ))}
            </div>
          ) : latestNews.length === 0 ? (
            <EmptyNews message='কোনো সংবাদ পাওয়া যায়নি। অন্য শব্দ দিয়ে আবার অনুসন্ধান করুন।' />
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
              {latestNews.slice(0, 24).map(news => (
                <LatestNewsCard key={news._id} news={news} />
              ))}
            </div>
          )}
        </div>
      </main>
    )
  }

  // ======================================
  // Main Home Page
  // ======================================

  return (
    <main className='min-h-screen bg-white text-[#202020]'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12'>
        {/* Featured News */}

        <section className='mb-12 lg:mb-14'>
          {/* <SectionHeading title='প্রধান সংবাদ' icon={FiLayers} /> */}

          {loading ? (
            <div className='grid grid-cols-1 lg:grid-cols-5 gap-7 lg:gap-9'>
              <div className='lg:col-span-3'>
                <NewsSkeleton variant='featured' />
              </div>

              <div className='lg:col-span-2 space-y-6'>
                {[1, 2, 3].map(item => (
                  <NewsSkeleton key={item} variant='horizontal' />
                ))}
              </div>
            </div>
          ) : featuredNews.length === 0 ? (
            <EmptyNews message='কোনো প্রধান সংবাদ পাওয়া যায়নি।' />
          ) : (
            <div className='grid grid-cols-1 lg:grid-cols-5 gap-7 lg:gap-9'>
              <div className='lg:col-span-3'>
                <NewsCard news={featuredNews[0]} variant='featured' />
              </div>

              <div className='lg:col-span-2 flex flex-col gap-5'>
                {featuredNews.slice(1).map(news => (
                  <div
                    key={news._id}
                    className='border-b border-[#202020]/15 pb-5 last:border-0'
                  >
                    <NewsCard news={news} variant='horizontal' />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Advertisement 1 */}

        <div className='mb-12 lg:mb-14'>
          <Advertisement ad={advertisements[0]} />
        </div>

        {/* Latest and Popular News */}

        <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-16'>
          {/* Latest News */}

          <section className='lg:col-span-8 min-w-0'>
            <SectionHeading title='সর্বশেষ সংবাদ' icon={FiClock} />

            {loading ? (
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
                {Array.from({ length: 12 }).map((_, index) => (
                  <NewsSkeleton key={index} variant='horizontal' />
                ))}
              </div>
            ) : latestNews.length === 0 ? (
              <EmptyNews />
            ) : (
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5'>
                {latestNews.slice(0, 24).map(news => (
                  <LatestNewsCard key={news._id} news={news} />
                ))}
              </div>
            )}

            {/* Advertisement 2 */}

            <div className='mt-6'>
              <Advertisement ad={advertisements[1]} />
            </div>
          </section>

          {/* Popular News */}

          <aside className='lg:col-span-4 min-w-0'>
            <div className='lg:sticky lg:top-24'>
              <SectionHeading title='জনপ্রিয় সংবাদ' icon={FiTrendingUp} />

              <div className='bg-white border border-[#202020]/5 p-5 sm:p-6'>
                {loading ? (
                  <div className='space-y-6'>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <NewsSkeleton key={index} variant='horizontal' />
                    ))}
                  </div>
                ) : popularNews.length === 0 ? (
                  <EmptyNews message='জনপ্রিয় সংবাদ পাওয়া যায়নি।' />
                ) : (
                  <div className='divide-y divide-[#202020]/10'>
                    {popularNews.map((news, index) => (
                      <div
                        key={news._id}
                        className='flex gap-4 py-5 first:pt-0 last:pb-0'
                      >
                        {/* <span className='text-2xl font-bold text-[#34483C]/45 leading-none shrink-0'>
                          {String(index + 1)
                            .padStart(2, '0')
                            .replace(
                              /[0-9]/g,
                              digit => '০১২৩৪৫৬৭৮৯'[Number(digit)]
                            )}
                        </span> */}

                        <div className='flex-1 min-w-0'>
                          <NewsCard news={news} variant='horizontal' />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Editorial Box */}

              <div className='mt-7 bg-[#34483C] text-white p-7 lg:p-8'>
                <h3 className='text-2xl lg:text-3xl font-bold leading-snug mb-4 text-white'>
                  খবরের গভীরে, সত্যের সন্ধানে।
                </h3>

                <p className='text-base text-white/75 leading-relaxed'>
                  দেশ ও বিশ্বের গুরুত্বপূর্ণ সংবাদ জানতে নিয়মিত চোখ রাখুন
                  খবরনামায়।
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Category News Sections */}

        {CATEGORY_SECTIONS.map(section => (
          <NewsSection
            key={section.category}
            title={section.title}
            icon={section.icon}
            category={section.category}
            news={categoryNews[section.category] || []}
            loading={categoryLoading}
            limit={4}
          />
        ))}

        {/* Advertisement 3 */}

        <div className='mb-14 lg:mb-16'>
          <Advertisement ad={advertisements[2]} />
        </div>

        {/* More News */}

        <section className='mb-14'>
          <div className='bg-[#34483C] text-white p-7 sm:p-10 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-7'>
            <div>
              <h2 className='text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 text-white'>
                আরও সংবাদ পড়ুন
              </h2>

              <p className='text-base lg:text-lg text-white/70'>
                আপনার পছন্দের বিভাগ থেকে সর্বশেষ সংবাদ জেনে নিন।
              </p>
            </div>

            <Link
              to='/category/national'
              className='inline-flex items-center justify-center gap-3 px-7 py-4 bg-[#F8F7F4] text-[#34483C] text-base font-bold hover:bg-white transition-colors shrink-0'
            >
              সব সংবাদ দেখুন
              <FiArrowRight size={19} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Home
