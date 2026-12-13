const { Sequelize, DataTypes, Op } = require('sequelize');

const sequelize = new Sequelize('sqlite::memory:', { logging: false });

const Author = sequelize.define('Author', {
  name: { type: DataTypes.STRING, allowNull: false },
  country: DataTypes.STRING,
});

const Post = sequelize.define('Post', {
  title: { type: DataTypes.STRING, allowNull: false },
  wordCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  published: { type: DataTypes.BOOLEAN, defaultValue: false },
});

// Both sides of the relationship should be declared. hasMany puts AuthorId on
// Posts; belongsTo lets you go the other way (post.getAuthor(), include: Author).
// `as` renames the property that holds the loaded rows.
Author.hasMany(Post, { as: 'posts', foreignKey: 'authorId', onDelete: 'CASCADE' });
Post.belongsTo(Author, { as: 'author', foreignKey: 'authorId' });

await sequelize.sync({ force: true });

const asha = await Author.create({ name: 'Asha Rao', country: 'IN' });
const lukas = await Author.create({ name: 'Lukas Brandt', country: 'DE' });
await Author.create({ name: 'Newcomer', country: 'NZ' });

// The alias 'posts' decides the accessor names: getPosts, countPosts, and the
// singular forms createPost / addPost / hasPost.
await asha.createPost({ title: 'Indexes explained', wordCount: 1800, published: true });
await asha.createPost({ title: 'Why transactions matter', wordCount: 2400, published: true });
await asha.createPost({ title: 'Draft: sharding', wordCount: 300 });
const lukasPost = await Post.create({ title: 'Migrations in practice', wordCount: 2100, published: true, authorId: lukas.id });

// ---- the accessors ---------------------------------------------------
console.log('asha has', await asha.countPosts(), 'posts');
const longOnes = await asha.getPosts({ where: { wordCount: { [Op.gt]: 1000 } }, order: [['wordCount', 'DESC']] });
console.log('long posts:', longOnes.map((p) => p.title));
console.log('belongs to:', (await lukasPost.getAuthor()).name);
console.log('asha has that post?', await asha.hasPost(lukasPost), '| lukas?', await lukas.hasPost(lukasPost));

// ---- eager loading: one call, nested objects --------------------------
const authors = await Author.findAll({ include: { model: Post, as: 'posts' }, order: [['id', 'ASC']] });
for (const a of authors) {
  console.log(`${a.name}: ${a.posts.length} post(s)`, a.posts.map((p) => p.title));
}

// `where` inside include filters the children. With a where, Sequelize switches
// to an INNER JOIN (required: true), so authors with no match vanish.
const withPublished = await Author.findAll({
  include: { model: Post, as: 'posts', where: { published: true }, attributes: ['title'] },
});
console.log('authors with published posts:', withPublished.map((a) => `${a.name}=${a.posts.length}`));

// required: false keeps the LEFT JOIN even when a where is present.
const everyone = await Author.findAll({
  include: { model: Post, as: 'posts', where: { published: true }, required: false },
  order: [['id', 'ASC']],
});
console.log('left join keeps empty authors:', everyone.map((a) => `${a.name}=${a.posts.length}`));

// The other direction: each post carries its author.
const feed = await Post.findAll({ include: { model: Author, as: 'author', attributes: ['name', 'country'] }, order: [['title', 'ASC']] });
console.log(feed.map((p) => `${p.title} (${p.author.name}, ${p.author.country})`));

// toJSON() nests everything, which is what an API would send back.
console.log(JSON.stringify((await Author.findByPk(lukas.id, { include: { model: Post, as: 'posts', attributes: ['id', 'title'] }, attributes: ['id', 'name'] })).toJSON()));

// ---- reassign and cascade ---------------------------------------------
await lukas.addPost((await Post.findOne({ where: { title: 'Draft: sharding' } })));
console.log('lukas now has', await lukas.countPosts(), 'posts; asha has', await asha.countPosts());

// onDelete: 'CASCADE' means the database removes the children for us.
await asha.destroy();
console.log('posts after deleting asha:', (await Post.findAll()).map((p) => p.title));
