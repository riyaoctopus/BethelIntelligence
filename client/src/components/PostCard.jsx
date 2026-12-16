import GableCard from './GableCard.jsx';
import { formatDate } from '../lib/format.js';

// Card for one property / project post. `base` is the section URL: /property or /our-projects
export default function PostCard({ post, base, index = 0 }) {
  return (
    <GableCard
      to={`${base}/${post.slug}`}
      image={post.image}
      chip={post.categories[0]?.name}
      title={post.title}
      date={formatDate(post.date)}
      text={post.summary}
      index={index}
    />
  );
}
