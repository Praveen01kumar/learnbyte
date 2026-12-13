const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize('sqlite::memory:', { logging: false });

const Student = sequelize.define('Student', { name: DataTypes.STRING });
const Course = sequelize.define('Course', { title: DataTypes.STRING, credits: DataTypes.INTEGER });

// Giving the join table its own model lets us store facts about the *pair*:
// a grade only makes sense for "this student in that course".
const Enrollment = sequelize.define('Enrollment', {
  grade: DataTypes.STRING,
  term: { type: DataTypes.STRING, defaultValue: 'fall' },
});

Student.belongsToMany(Course, { through: Enrollment });
Course.belongsToMany(Student, { through: Enrollment });

await sequelize.sync({ force: true });

const [mei, tomas, nadia] = await Student.bulkCreate([{ name: 'Mei' }, { name: 'Tomas' }, { name: 'Nadia' }]);
const [algebra, history, biology] = await Course.bulkCreate([
  { title: 'Linear Algebra', credits: 4 },
  { title: 'Modern History', credits: 3 },
  { title: 'Cell Biology', credits: 4 },
]);

// Add rows to the join table through either side. `through` carries the extras.
await mei.addCourse(algebra, { through: { grade: 'A' } });
await mei.addCourses([history, biology], { through: { term: 'spring' } });
await algebra.addStudents([tomas, nadia]);
console.log('Mei is taking', await mei.countCourses(), 'courses');
console.log('Algebra has', await algebra.countStudents(), 'students');

// Each loaded course carries its join row under the through model's name.
const meiCourses = await mei.getCourses({ order: [['title', 'ASC']] });
for (const c of meiCourses) {
  console.log(`${c.title}: grade=${c.Enrollment.grade}, term=${c.Enrollment.term}`);
}

// Eager loading from the other side, trimming what comes from the join table.
const roster = await Course.findAll({
  include: { model: Student, through: { attributes: ['grade'] } },
  order: [['title', 'ASC']],
});
for (const c of roster) {
  console.log(c.title, '->', c.Students.map((s) => `${s.name}(${s.Enrollment.grade})`));
}

// Updating an existing link: add again with new through values.
await mei.addCourse(history, { through: { grade: 'B+' } });
const link = await Enrollment.findOne({ where: { StudentId: mei.id, CourseId: history.id } });
console.log('history grade now:', link.grade);

// set* replaces the whole collection: anything not listed is unlinked.
await tomas.setCourses([biology]);
console.log('Tomas now takes:', (await tomas.getCourses()).map((c) => c.title));
console.log('hasCourse(algebra) for Tomas?', await tomas.hasCourse(algebra));

// remove* deletes only the join row, never the Course itself.
await mei.removeCourse(biology);
console.log('courses still exist:', await Course.count(), '| enrollment rows:', await Enrollment.count());

// The composite key (StudentId, CourseId) stops duplicate links.
const rows = await Enrollment.findAll({ raw: true, attributes: ['StudentId', 'CourseId', 'grade', 'term'], order: [['StudentId', 'ASC'], ['CourseId', 'ASC']] });
console.log(rows);
