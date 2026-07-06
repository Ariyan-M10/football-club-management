const {
  PrismaClient,
  UserRole,
  PlayerPosition,
  StaffRole,
  MatchStatus,
  IncomeCategory,
  ExpenseCategory,
  InjuryStatus,
  TrainingAttendanceStatus,
} = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

const DEMO_PASSWORD = "password123";

const demoUserEmails = [
  "superadmin@fcm.test",
  "clubadmin@fcm.test",
  "coach@fcm.test",
  "staff@fcm.test",
  "player@fcm.test",
  "admin@club.com",
  "manager@club.com",
  "coach@club.com",
];

const demoClubNames = ["FCM Demo Club", "FCM Demo FC", "FCM Academy FC"];

async function resetDemoData() {
  const demoClubs = await prisma.club.findMany({
    where: { name: { in: demoClubNames } },
    select: { id: true },
  });

  const clubIds = demoClubs.map((club) => club.id);

  if (clubIds.length) {
    const teams = await prisma.team.findMany({
      where: { clubId: { in: clubIds } },
      select: { id: true },
    });
    const teamIds = teams.map((team) => team.id);

    const players = await prisma.player.findMany({
      where: { teamId: { in: teamIds } },
      select: { id: true },
    });
    const playerIds = players.map((player) => player.id);

    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { homeTeamId: { in: teamIds } },
          { awayTeamId: { in: teamIds } },
          { season: { clubId: { in: clubIds } } },
        ],
      },
      select: { id: true },
    });
    const matchIds = matches.map((match) => match.id);

    const trainings = await prisma.training.findMany({
      where: { clubId: { in: clubIds } },
      select: { id: true },
    });
    const trainingIds = trainings.map((training) => training.id);

    await prisma.playerMatchStats.deleteMany({
      where: {
        OR: [
          { matchId: { in: matchIds } },
          { playerId: { in: playerIds } },
        ],
      },
    });

    await prisma.matchEvent.deleteMany({
      where: {
        OR: [
          { matchId: { in: matchIds } },
          { playerId: { in: playerIds } },
          { teamId: { in: teamIds } },
        ],
      },
    });

    await prisma.trainingAttendance.deleteMany({
      where: {
        OR: [
          { trainingId: { in: trainingIds } },
          { playerId: { in: playerIds } },
        ],
      },
    });

    await prisma.injury.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.match.deleteMany({
      where: { id: { in: matchIds } },
    });

    await prisma.training.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.income.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.expense.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.staff.deleteMany({
      where: { teamId: { in: teamIds } },
    });

    await prisma.player.deleteMany({
      where: { teamId: { in: teamIds } },
    });

    await prisma.team.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.season.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.clubMembership.deleteMany({
      where: { clubId: { in: clubIds } },
    });

    await prisma.club.deleteMany({
      where: { id: { in: clubIds } },
    });
  }

  await prisma.clubMembership.deleteMany({
    where: { user: { email: { in: demoUserEmails } } },
  });

  await prisma.user.deleteMany({
    where: { email: { in: demoUserEmails } },
  });
}

async function createUser({ email, name, role, password }) {
  return prisma.user.create({
    data: {
      email,
      name,
      role,
      password,
    },
  });
}

async function createMembership(userId, clubId, role) {
  return prisma.clubMembership.create({
    data: {
      userId,
      clubId,
      role,
    },
  });
}

function addDays(baseDate, days) {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + days);
  return date;
}

function withTime(date, hours, minutes) {
  const nextDate = new Date(date);
  nextDate.setUTCHours(hours, minutes, 0, 0);
  return nextDate;
}

async function createPlayers(teamId, players) {
  return Promise.all(
    players.map((player) =>
      prisma.player.create({
        data: {
          teamId,
          firstName: player.firstName,
          lastName: player.lastName,
          birthDate: new Date(player.birthDate),
          nationality: player.nationality,
          position: player.position,
          jerseyNumber: player.jerseyNumber,
        },
      }),
    ),
  );
}

async function main() {
  await resetDemoData();

  const password = await bcrypt.hash(DEMO_PASSWORD, 10);
  const now = new Date("2026-07-05T09:00:00.000Z");

  const superAdmin = await createUser({
    email: "superadmin@fcm.test",
    name: "Super Admin",
    role: UserRole.SUPER_ADMIN,
    password,
  });

  const clubAdmin = await createUser({
    email: "clubadmin@fcm.test",
    name: "Club Admin",
    role: UserRole.CLUB_ADMIN,
    password,
  });

  const coachUser = await createUser({
    email: "coach@fcm.test",
    name: "Head Coach",
    role: UserRole.COACH,
    password,
  });

  const staffUser = await createUser({
    email: "staff@fcm.test",
    name: "Medical Staff",
    role: UserRole.STAFF,
    password,
  });

  const playerUser = await createUser({
    email: "player@fcm.test",
    name: "Demo Player",
    role: UserRole.PLAYER,
    password,
  });

  const firstClub = await prisma.club.create({
    data: {
      name: "FCM Demo FC",
      city: "Tehran",
      logoUrl: null,
    },
  });

  const secondClub = await prisma.club.create({
    data: {
      name: "FCM Academy FC",
      city: "Shiraz",
      logoUrl: null,
    },
  });

  await createMembership(clubAdmin.id, firstClub.id, UserRole.CLUB_ADMIN);
  await createMembership(coachUser.id, firstClub.id, UserRole.COACH);
  await createMembership(staffUser.id, firstClub.id, UserRole.STAFF);
  await createMembership(playerUser.id, firstClub.id, UserRole.PLAYER);

  const firstSeason = await prisma.season.create({
    data: {
      clubId: firstClub.id,
      name: "2026/27",
      startDate: new Date("2026-07-01T00:00:00.000Z"),
      endDate: new Date("2027-06-30T23:59:59.000Z"),
      isActive: true,
    },
  });

  const secondSeason = await prisma.season.create({
    data: {
      clubId: secondClub.id,
      name: "2026/27",
      startDate: new Date("2026-07-01T00:00:00.000Z"),
      endDate: new Date("2027-06-30T23:59:59.000Z"),
      isActive: true,
    },
  });

  const seniorTeam = await prisma.team.create({
    data: {
      clubId: firstClub.id,
      seasonId: firstSeason.id,
      name: "Senior Team",
      ageCategory: "Senior",
    },
  });

  const u21Team = await prisma.team.create({
    data: {
      clubId: firstClub.id,
      seasonId: firstSeason.id,
      name: "U21 Team",
      ageCategory: "U21",
    },
  });

  const academyTeam = await prisma.team.create({
    data: {
      clubId: secondClub.id,
      seasonId: secondSeason.id,
      name: "Academy Team",
      ageCategory: "U18",
    },
  });

  const reserveTeam = await prisma.team.create({
    data: {
      clubId: secondClub.id,
      seasonId: secondSeason.id,
      name: "Reserve Team",
      ageCategory: "Reserve",
    },
  });

  const seniorPlayers = await createPlayers(seniorTeam.id, [
    { firstName: "Amir", lastName: "Rezaei", birthDate: "2000-01-12", nationality: "Iran", position: PlayerPosition.GK, jerseyNumber: 1 },
    { firstName: "Sina", lastName: "Mohammadi", birthDate: "1999-04-22", nationality: "Iran", position: PlayerPosition.CB, jerseyNumber: 4 },
    { firstName: "Arman", lastName: "Karimi", birthDate: "2001-08-18", nationality: "Iran", position: PlayerPosition.RB, jerseyNumber: 2 },
    { firstName: "Mahan", lastName: "Ahmadi", birthDate: "2002-02-10", nationality: "Iran", position: PlayerPosition.CM, jerseyNumber: 8 },
    { firstName: "Navid", lastName: "Hosseini", birthDate: "1998-11-03", nationality: "Iran", position: PlayerPosition.ST, jerseyNumber: 9 },
    { firstName: "Kian", lastName: "Nouri", birthDate: "2000-06-30", nationality: "Iran", position: PlayerPosition.LW, jerseyNumber: 11 },
    { firstName: "Parsa", lastName: "Mousavi", birthDate: "2001-09-09", nationality: "Iran", position: PlayerPosition.CDM, jerseyNumber: 6 },
    { firstName: "Saman", lastName: "Akbari", birthDate: "1997-12-01", nationality: "Iran", position: PlayerPosition.RW, jerseyNumber: 7 },
  ]);

  const u21Players = await createPlayers(u21Team.id, [
    { firstName: "Bardia", lastName: "Kazemi", birthDate: "2005-01-20", nationality: "Iran", position: PlayerPosition.GK, jerseyNumber: 21 },
    { firstName: "Aria", lastName: "Sadeghi", birthDate: "2004-03-14", nationality: "Iran", position: PlayerPosition.CB, jerseyNumber: 24 },
    { firstName: "Radin", lastName: "Moradi", birthDate: "2005-05-25", nationality: "Iran", position: PlayerPosition.LB, jerseyNumber: 23 },
    { firstName: "Yasin", lastName: "Ghasemi", birthDate: "2004-10-12", nationality: "Iran", position: PlayerPosition.CAM, jerseyNumber: 28 },
  ]);

  const academyPlayers = await createPlayers(academyTeam.id, [
    { firstName: "Mohammad", lastName: "Jafari", birthDate: "2007-02-11", nationality: "Iran", position: PlayerPosition.ST, jerseyNumber: 30 },
    { firstName: "Ali", lastName: "Sharifi", birthDate: "2007-07-19", nationality: "Iran", position: PlayerPosition.CM, jerseyNumber: 32 },
    { firstName: "Hesam", lastName: "Bahrami", birthDate: "2006-09-28", nationality: "Iran", position: PlayerPosition.RW, jerseyNumber: 33 },
    { firstName: "Mani", lastName: "Rostami", birthDate: "2006-12-08", nationality: "Iran", position: PlayerPosition.CB, jerseyNumber: 34 },
  ]);

  await prisma.staff.createMany({
    data: [
      {
        teamId: seniorTeam.id,
        firstName: "Farhad",
        lastName: "Ahmadpour",
        role: StaffRole.HEAD_COACH,
        phone: "09120000001",
        email: "coach@fcm.test",
      },
      {
        teamId: seniorTeam.id,
        firstName: "Maryam",
        lastName: "Kazemi",
        role: StaffRole.PHYSIO,
        phone: "09120000002",
        email: "staff@fcm.test",
      },
      {
        teamId: u21Team.id,
        firstName: "Hamid",
        lastName: "Nouri",
        role: StaffRole.ASSISTANT_COACH,
        phone: "09120000003",
        email: "assistant@fcm.test",
      },
      {
        teamId: academyTeam.id,
        firstName: "Sara",
        lastName: "Moradi",
        role: StaffRole.ANALYST,
        phone: "09120000004",
        email: "analyst@fcm.test",
      },
    ],
  });

  await prisma.match.createMany({
    data: [
      {
        homeTeamId: seniorTeam.id,
        awayTeamId: u21Team.id,
        seasonId: firstSeason.id,
        dateTime: addDays(now, 3),
        status: MatchStatus.FINISHED,
        scoreHome: 3,
        scoreAway: 1,
        venue: "Azadi Stadium",
        createdBy: superAdmin.id,
      },
      {
        homeTeamId: u21Team.id,
        awayTeamId: seniorTeam.id,
        seasonId: firstSeason.id,
        dateTime: addDays(now, 10),
        status: MatchStatus.SCHEDULED,
        scoreHome: 0,
        scoreAway: 0,
        venue: "Training Ground 2",
        createdBy: coachUser.id,
      },
      {
        homeTeamId: academyTeam.id,
        awayTeamId: reserveTeam.id,
        seasonId: secondSeason.id,
        dateTime: addDays(now, 5),
        status: MatchStatus.LIVE,
        scoreHome: 1,
        scoreAway: 1,
        venue: "Hafezieh Stadium",
        createdBy: superAdmin.id,
      },
    ],
  });

  const firstTrainingDate = addDays(now, 1);
  const secondTrainingDate = addDays(now, 4);
  const thirdTrainingDate = addDays(now, 2);

  const trainings = await Promise.all([
    prisma.training.create({
      data: {
        clubId: firstClub.id,
        title: "Morning Tactical Session",
        description: "Pressing, passing, and set pieces",
        date: firstTrainingDate,
        startTime: withTime(firstTrainingDate, 8, 30),
        endTime: withTime(firstTrainingDate, 10, 30),
        location: "Main Training Ground",
        notes: "Focus on build-up play",
      },
    }),
    prisma.training.create({
      data: {
        clubId: firstClub.id,
        title: "Recovery Session",
        description: "Post-match recovery",
        date: secondTrainingDate,
        startTime: withTime(secondTrainingDate, 9, 0),
        endTime: withTime(secondTrainingDate, 10, 30),
        location: "Gym",
        notes: "Low intensity",
      },
    }),
    prisma.training.create({
      data: {
        clubId: secondClub.id,
        title: "Academy Technical Session",
        description: "Individual technical drills",
        date: thirdTrainingDate,
        startTime: withTime(thirdTrainingDate, 9, 30),
        endTime: withTime(thirdTrainingDate, 12, 0),
        location: "Academy Pitch",
        notes: "Grouped by position",
      },
    }),
  ]);

  await prisma.trainingAttendance.createMany({
    data: seniorPlayers.slice(0, 6).map((player, index) => ({
      trainingId: trainings[0].id,
      playerId: player.id,
      status:
        index === 2
          ? TrainingAttendanceStatus.INJURED
          : TrainingAttendanceStatus.PRESENT,
      notes: index === 2 ? "Light session due to muscle pain" : null,
    })),
  });

  await prisma.income.createMany({
    data: [
      {
        clubId: firstClub.id,
        title: "Main Sponsorship Deal",
        description: "First payment for season sponsorship",
        amount: "250000.00",
        category: IncomeCategory.SPONSORSHIP,
        incomeDate: new Date("2026-07-01T00:00:00.000Z"),
        createdBy: clubAdmin.id,
      },
      {
        clubId: firstClub.id,
        title: "Friendly Match Ticket Sales",
        description: "Pre-season friendly revenue",
        amount: "45000.00",
        category: IncomeCategory.TICKET_SALES,
        incomeDate: new Date("2026-07-04T00:00:00.000Z"),
        createdBy: clubAdmin.id,
      },
      {
        clubId: secondClub.id,
        title: "Academy Membership Fees",
        description: "Summer academy registration",
        amount: "85000.00",
        category: IncomeCategory.MEMBERSHIP_FEES,
        incomeDate: new Date("2026-07-03T00:00:00.000Z"),
        createdBy: superAdmin.id,
      },
    ],
  });

  await prisma.expense.createMany({
    data: [
      {
        clubId: firstClub.id,
        title: "Training Equipment",
        description: "Balls, cones, and bibs",
        amount: "18000.00",
        category: ExpenseCategory.EQUIPMENT,
        expenseDate: new Date("2026-07-02T00:00:00.000Z"),
        createdBy: clubAdmin.id,
      },
      {
        clubId: firstClub.id,
        title: "Medical Treatment",
        description: "Physiotherapy for injured player",
        amount: "7200.00",
        category: ExpenseCategory.MEDICAL,
        expenseDate: new Date("2026-07-05T00:00:00.000Z"),
        createdBy: staffUser.id,
      },
      {
        clubId: secondClub.id,
        title: "Academy Transport",
        description: "Bus for friendly match",
        amount: "5400.00",
        category: ExpenseCategory.TRANSPORTATION,
        expenseDate: new Date("2026-07-06T00:00:00.000Z"),
        createdBy: superAdmin.id,
      },
    ],
  });

  await prisma.injury.createMany({
    data: [
      {
        playerId: seniorPlayers[2].id,
        clubId: firstClub.id,
        injuryType: "Hamstring strain",
        description: "Minor injury during sprint drills",
        injuryDate: new Date("2026-07-03T00:00:00.000Z"),
        expectedReturnDate: new Date("2026-07-20T00:00:00.000Z"),
        actualReturnDate: null,
        status: InjuryStatus.ACTIVE,
        medicalNotes: "Needs physiotherapy and light training",
        createdById: staffUser.id,
      },
      {
        playerId: seniorPlayers[5].id,
        clubId: firstClub.id,
        injuryType: "Ankle sprain",
        description: "Injury during friendly match",
        injuryDate: new Date("2026-06-18T00:00:00.000Z"),
        expectedReturnDate: new Date("2026-07-01T00:00:00.000Z"),
        actualReturnDate: new Date("2026-06-30T00:00:00.000Z"),
        status: InjuryStatus.RECOVERED,
        medicalNotes: "Fully returned to team training",
        createdById: staffUser.id,
        updatedById: staffUser.id,
      },
      {
        playerId: academyPlayers[1].id,
        clubId: secondClub.id,
        injuryType: "Knee pain",
        description: "Requires further assessment",
        injuryDate: new Date("2026-07-04T00:00:00.000Z"),
        expectedReturnDate: new Date("2026-07-18T00:00:00.000Z"),
        actualReturnDate: null,
        status: InjuryStatus.ACTIVE,
        medicalNotes: "Individual session until next check",
        createdById: superAdmin.id,
      },
    ],
  });

  console.log("Demo seed completed.");
  console.log("Login users:");
  console.log(`  superadmin@fcm.test / ${DEMO_PASSWORD}`);
  console.log(`  clubadmin@fcm.test / ${DEMO_PASSWORD}`);
  console.log(`  coach@fcm.test / ${DEMO_PASSWORD}`);
  console.log(`  staff@fcm.test / ${DEMO_PASSWORD}`);
  console.log(`  player@fcm.test / ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
