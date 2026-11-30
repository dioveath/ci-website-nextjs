import groq from 'groq';

const courseProjection = `{
  "id": courseId,
  "slug": slug.current,
  title,
  level,
  "coverImg": coverImage.asset->url,
  tagline,
  description,
  "outcomes": coalesce(outcomes, []),
  "audience": coalesce(audience, []),
  "category": category->{ "id": slug.current, title, description, "order": coalesce(order, 0) },
  "instructor": instructor->{ name, role, bio, "photo": photo.asset->url },
  "faqs": coalesce(faqs[]{ question, answer }, []),
  "price": select(price > 0 => { "amount": price * 100, "currency": "NPR" }, null),
  "listed": coalesce(listed, true),
  "enrollmentOpen": coalesce(enrollmentOpen, false),
  "prerequisiteIds": coalesce(prerequisites[]->courseId, []),
  "sections": coalesce(sections[]{
    "key": _key,
    title,
    "lessons": coalesce(lessons[]{
      "id": lessonId.current,
      title,
      "type": coalesce(type, "video"),
      "durationSec": durationMinutes * 60,
      "video": select(
        type == "article" => null,
        defined(videoUid) => { "provider": "cloudflare", videoUid },
        { "provider": "placeholder" }
      )
    }, [])
  }, [])
}`;

export const coursesQuery = groq`
  *[_type == "course" && defined(courseId) && coalesce(listed, true)] | order(order asc) ${courseProjection}
`;

export const courseByIdQuery = groq`
  *[_type == "course" && courseId == $id][0] ${courseProjection}
`;

export const coursesByIdsQuery = groq`
  *[_type == "course" && courseId in $ids] ${courseProjection}
`;

export const allCoursesQuery = groq`
  *[_type == "course" && defined(courseId)] | order(order asc) ${courseProjection}
`;

export const courseIdsQuery = groq`*[_type == "course" && defined(courseId)].courseId`;

export const lessonContentQuery = groq`
  *[_type == "lessonContent" && courseId == $courseId && lessonId == $lessonId][0]{ body }
`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0]{
    orgName,
    footerDescription,
    contact,
    partners,
    playStoreLink,
    copyright,
    "footerLinks": *[_type == "navigation"][0].footerLinks
  }
`;

export const homePageQuery = groq`
  *[_type == "homePage"][0]{
    "hero": hero{ ..., "image": image.asset->url },
    featureVideoUrl,
    stories,
    stats,
    faqs,
    appPromo,
    "featuredCourses": coalesce(
      featuredCourses[]->[defined(courseId) && coalesce(listed, true)] ${courseProjection},
      *[_type == "course" && defined(courseId) && coalesce(listed, true)] | order(order asc) [0...3] ${courseProjection}
    )
  }
`;

export const contactPageQuery = groq`
  *[_type == "contactPage"][0]{
    title,
    description,
    "image": image.asset->url,
    "contact": *[_type == "siteSettings"][0].contact
  }
`;

export const businessPageQuery = groq`
  *[_type == "businessPage"][0]{
    "hero": hero{ ..., "image": image.asset->url },
    promise,
    capacity,
    figures,
    offer,
    "focus": focus[]{ ..., "image": image.asset->url },
    services,
    reply,
    reach,
    steps,
    faqs,
    booking
  }
`;

export const navigationQuery = groq`
  *[_type == "navigation"][0]{
    headerLinks
  }
`;

export const postsQuery = groq`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    "slug": slug.current,
    title,
    excerpt,
    "coverImg": coalesce(coverImage.asset->url, "/charichatower.jpg"),
    "authorName": coalesce(authorName, "Charicha Institute"),
    "authorImg": authorImage.asset->url,
    "category": coalesce(category, "Tech"),
    publishedAt
  }
`;

export const postBySlugQuery = groq`
  *[_type == "post" && slug.current == $slug][0] {
    "slug": slug.current,
    title,
    excerpt,
    "coverImg": coalesce(coverImage.asset->url, null),
    "authorName": coalesce(authorName, "Charicha Institute"),
    "authorImg": authorImage.asset->url,
    "category": coalesce(category, "Tech"),
    publishedAt,
    body
  }
`;
