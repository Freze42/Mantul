import { db } from "./index";
import { trainingPrograms, userPrograms } from "./schema";
import type { ProgramSchedule } from "./schema";

const programs: {
  name: string;
  distance: string;
  level: string;
  durationWeeks: number;
  description: string;
  schedule: ProgramSchedule;
}[] = [
  // ==================== 5K BEGINNER ====================
  {
    name: "5K Beginner — Couch to 5K",
    distance: "5k",
    level: "beginner",
    durationWeeks: 8,
    description: "Program 8 minggu untuk pemula yang ingin menyelesaikan 5K pertama. Dimulai dari kombinasi jalan-lari, secara bertahap membangun ketahanan hingga bisa lari 5K tanpa berhenti.",
    schedule: {
      weeks: [
        {
          week: 1, label: "Week 1: Memulai Perjalanan", labelId: "Minggu 1: Memulai Perjalanan", totalDistance: 6,
          days: [
            { day: 1, type: "easy", title: "Walk-Run Intervals", titleId: "Interval Jalan-Lari", distance: 3, duration: 25, description: "Alternate 1 min jog / 1.5 min walk x 8. Keep effort very easy.", descriptionId: "Selang 1 menit lari pelan / 1.5 menit jalan x 8. Usaha sangat ringan.", pace: "7:00-7:30/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Light stretching or gentle walk if desired.", descriptionId: "Peregangan ringan atau jalan santai jika ingin." },
            { day: 3, type: "easy", title: "Walk-Run Intervals", titleId: "Interval Jalan-Lari", distance: 3, duration: 25, description: "Alternate 1 min jog / 1.5 min walk x 8. Same as Day 1.", descriptionId: "Selang 1 menit lari pelan / 1.5 menit jalan x 8. Sama seperti Hari 1.", pace: "7:00-7:30/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest and recover.", descriptionId: "Istirahat dan pemulihan." },
            { day: 5, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 20, description: "Cycling, swimming, or bodyweight exercises.", descriptionId: "Bersepeda, berenang, atau latihan beban tubuh." },
            { day: 6, type: "easy", title: "Long Walk-Run", titleId: "Jalan-Lari Panjang", distance: 3.5, duration: 30, description: "Alternate 2 min jog / 1 min walk x 7. Slightly longer running segments.", descriptionId: "Selang 2 menit lari / 1 menit jalan x 7. Bagian lari sedikit lebih lama.", pace: "7:00/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest day.", descriptionId: "Hari istirahat penuh." },
          ],
        },
        {
          week: 2, label: "Week 2: Building Consistency", labelId: "Minggu 2: Membangun Konsistensi", totalDistance: 8,
          days: [
            { day: 1, type: "easy", title: "Walk-Run Intervals", titleId: "Interval Jalan-Lari", distance: 3.5, duration: 28, description: "Alternate 2 min jog / 1 min walk x 7.", descriptionId: "Selang 2 menit lari / 1 menit jalan x 7.", pace: "6:45-7:15/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "easy", title: "Walk-Run Intervals", titleId: "Interval Jalan-Lari", distance: 3.5, duration: 28, description: "Alternate 2 min jog / 1 min walk x 7.", descriptionId: "Selang 2 menit lari / 1 menit jalan x 7.", pace: "6:45-7:15/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 5, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 25, description: "Low-impact cardio of your choice.", descriptionId: "Kardio low-impact pilihan Anda." },
            { day: 6, type: "easy", title: "Long Walk-Run", titleId: "Jalan-Lari Panjang", distance: 4, duration: 35, description: "Alternate 3 min jog / 1 min walk x 6. Extending running time.", descriptionId: "Selang 3 menit lari / 1 menit jalan x 6. Perpanjang waktu lari.", pace: "6:45/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 3, label: "Week 3: Longer Runs", labelId: "Minggu 3: Lari Lebih Lama", totalDistance: 10,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Walk", titleId: "Lari Pelan + Jalan", distance: 4, duration: 32, description: "Alternate 4 min jog / 1 min walk x 5.", descriptionId: "Selang 4 menit lari / 1 menit jalan x 5.", pace: "6:30-7:00/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "easy", title: "Easy Run + Walk", titleId: "Lari Pelan + Jalan", distance: 4, duration: 32, description: "Alternate 4 min jog / 1 min walk x 5.", descriptionId: "Selang 4 menit lari / 1 menit jalan x 5.", pace: "6:30-7:00/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 5, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 25, description: "Optional light cross training.", descriptionId: "Latihan silang ringan opsional." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 5, duration: 42, description: "Run 5 min / walk 1 min. You can do this! Try to keep running for longer stretches.", descriptionId: "Lari 5 menit / jalan 1 menit. Anda bisa! Cobalah lari lebih lama.", pace: "6:30/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 4, label: "Week 4: First Continuous Run", labelId: "Minggu 4: Lari Kontinu Pertama", totalDistance: 12,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 3, duration: 22, description: "Try running continuously! If needed, take short walk breaks.", descriptionId: "Coba lari terus! Jika perlu, berjalan sebentar.", pace: "6:30-7:00/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "stride", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 3.5, duration: 26, description: "15 min easy jog, then 4 x 15 sec fast strides with full recovery.", descriptionId: "15 menit lari pelan, lalu 4 x 15 detik akselerasi dengan pemulihan penuh.", pace: "6:30/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 5, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 30, description: "Moderate cross training.", descriptionId: "Latihan silang sedang." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 5.5, duration: 40, description: "Run continuously at conversational pace. Walk if needed.", descriptionId: "Lari terus dengan tempo ngobrol. Jalan jika perlu.", pace: "6:45/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 5, label: "Week 5: Building Endurance", labelId: "Minggu 5: Membangun Ketahanan", totalDistance: 14,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 4, duration: 28, description: "Continuous easy run. Focus on relaxed breathing.", descriptionId: "Lari pelan terus. Fokus pada pernapasan yang rileks.", pace: "6:15-6:45/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "tempo", title: "Easy Run + Tempo", titleId: "Lari Pelan + Tempo", distance: 4, duration: 30, description: "10 min easy, 5 min moderate effort, 5 min easy cooldown.", descriptionId: "10 menit pelan, 5 menit usaha sedang, 5 menit pelan pendinginan.", pace: "6:00-6:30/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 5, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 30, description: "Core and strength exercises.", descriptionId: "Latihan inti dan kekuatan." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 6, duration: 42, description: "Continuous easy run. You're building great endurance!", descriptionId: "Lari pelan terus. Anda sedang membangun ketahanan yang hebat!", pace: "6:30/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 6, label: "Week 6: Pushing Distance", labelId: "Minggu 6: Menambah Jarak", totalDistance: 16,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 4.5, duration: 30, description: "Steady easy run.", descriptionId: "Lari pelan stabil.", pace: "6:15-6:45/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "interval", title: "Intro Intervals", titleId: "Interval Pengenalan", distance: 4, duration: 30, description: "10 min easy warmup, 4 x 1 min faster / 2 min easy, 5 min cooldown.", descriptionId: "10 menit pemanasan, 4 x 1 menit lebih cepat / 2 menit pelan, 5 menit pendinginan.", pace: "5:45-6:15/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 5, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 30, description: "Light cross training.", descriptionId: "Latihan silang ringan." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 7, duration: 48, description: "Easy long run. Great progress!", descriptionId: "Lari jarak pelan. Kemajuan bagus!", pace: "6:30/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 7, label: "Week 7: Almost There!", labelId: "Minggu 7: Hampir Sampai!", totalDistance: 18,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 33, description: "Comfortable easy run.", descriptionId: "Lari pelan nyaman.", pace: "6:15-6:30/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 5, duration: 35, description: "10 min easy, 10 min at moderate pace (can talk but not sing), 5 min easy.", descriptionId: "10 menit pelan, 10 menit tempo sedang (bisa ngobrol tapi tidak bisa nyanyi), 5 menit pelan.", pace: "5:45-6:15/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 5, type: "easy", title: "Recovery Run", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy jog. Keep it relaxed.", descriptionId: "Lari pelan sekali. Tetap rileks.", pace: "6:45/km" },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 8, duration: 55, description: "Your longest run yet! Easy pace, you've got this! 💪", descriptionId: "Lari terpanjang Anda! Tempo pelan, Anda pasti bisa! 💪", pace: "6:30/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 8, label: "Week 8: Race Week! 🎉", labelId: "Minggu 8: Pekan Lomba! 🎉", totalDistance: 15,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 4, duration: 28, description: "Easy run with 4 x 20 sec strides at the end.", descriptionId: "Lari pelan dengan 4 x 20 detik akselerasi di akhir.", pace: "6:30/km" },
            { day: 2, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 3, type: "easy", title: "Shakeout Run", titleId: "Lari Ringan", distance: 3, duration: 20, description: "Very easy 20 min jog. Keep legs fresh.", descriptionId: "Lari pelan 20 menit. Jaga kaki tetap segar.", pace: "6:45/km" },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Hydrate well, eat carbs, prepare your gear.", descriptionId: "Minum cukup, makan karbo, siapkan perlengkapan." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Visualize your success. You're ready!", descriptionId: "Bayangkan kesuksesan Anda. Anda siap!" },
            { day: 6, type: "race", title: "🏁 5K RACE DAY!", titleId: "🏁 HARI LOMBA 5K!", distance: 5, duration: 30, description: "Start easy, settle into your pace, and finish strong! You've earned this! 🏅", descriptionId: "Mulai pelan, temukan tempo Anda, dan finis kuat! Anda pantas ini! 🏅", pace: "6:00/km" },
            { day: 7, type: "recovery", title: "Celebration Recovery", titleId: "Pemulihan Perayaan", distance: 2, duration: 15, description: "Easy walk or very light jog to celebrate and recover!", descriptionId: "Jalan santai atau lari ringan untuk merayakan dan memulihkan!", pace: "7:00/km" },
          ],
        },
      ],
    },
  },

  // ==================== 10K INTERMEDIATE ====================
  {
    name: "10K Intermediate — Speed & Endurance",
    distance: "10k",
    level: "intermediate",
    durationWeeks: 10,
    description: "Program 10 minggu untuk pelari yang sudah bisa lari 5K dan ingin menyelesaikan 10K dengan waktu yang lebih baik. Menggabungkan latihan tempo, interval, dan lari jarak untuk membangun kecepatan dan ketahanan.",
    schedule: {
      weeks: [
        {
          week: 1, label: "Week 1: Base Building", labelId: "Minggu 1: Membangun Basis", totalDistance: 22,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Comfortable conversational pace.", descriptionId: "Tempo ngobrol yang nyaman.", pace: "6:00-6:30/km" },
            { day: 2, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 6, duration: 38, description: "15 min easy, 15 min at tempo pace (7/10 effort), 8 min easy.", descriptionId: "15 menit pelan, 15 menit tempo (usaha 7/10), 8 menit pelan.", pace: "5:30-5:50/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest and recover.", descriptionId: "Istirahat dan pemulihan." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Relaxed easy run.", descriptionId: "Lari pelan rileks.", pace: "6:00-6:30/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 8, duration: 52, description: "Steady long run at easy pace.", descriptionId: "Lari jarak stabil dengan tempo pelan.", pace: "6:15-6:30/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy jog to flush the legs.", descriptionId: "Lari sangat pelan untuk menyegarkan kaki.", pace: "6:45/km" },
          ],
        },
        {
          week: 2, label: "Week 2: Adding Intervals", labelId: "Minggu 2: Menambah Interval", totalDistance: 24,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 5, duration: 32, description: "Easy run with 6 x 20 sec strides at the end.", descriptionId: "Lari pelan dengan 6 x 20 detik akselerasi di akhir.", pace: "6:00-6:30/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 7, duration: 45, description: "10 min warmup, 6 x 400m at 5K pace (200m jog recovery), 10 min cooldown.", descriptionId: "10 menit pemanasan, 6 x 400m tempo 5K (200m lari pelan), 10 menit pendinginan.", pace: "5:00-5:20/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Recovery pace.", descriptionId: "Tempo pemulihan.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 9, duration: 58, description: "Easy pace long run.", descriptionId: "Lari jarak tempo pelan.", pace: "6:15/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 3, label: "Week 3: Building Stamina", labelId: "Minggu 3: Membangun Stamina", totalDistance: 26,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 36, description: "Steady easy run.", descriptionId: "Lari pelan stabil.", pace: "6:00-6:30/km" },
            { day: 2, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 7, duration: 44, description: "10 min easy, 20 min at tempo pace, 10 min easy.", descriptionId: "10 menit pelan, 20 menit tempo, 10 menit pelan.", pace: "5:25-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 10, duration: 65, description: "Your first 10K distance! Easy pace, just complete the distance.", descriptionId: "Jarak 10K pertama Anda! Tempo pelan, selesaikan jaraknya.", pace: "6:15/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 4, label: "Week 4: Recovery Week", labelId: "Minggu 4: Minggu Pemulihan", totalDistance: 20,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 4, duration: 25, description: "Reduced volume recovery week.", descriptionId: "Minggu pemulihan volume dikurangi.", pace: "6:15-6:30/km" },
            { day: 2, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 5, duration: 32, description: "Easy with 4 x 20 sec strides.", descriptionId: "Pelan dengan 4 x 20 detik akselerasi.", pace: "6:15/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 30, description: "Optional light cross training.", descriptionId: "Latihan silang ringan opsional." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 7, duration: 45, description: "Reduced long run.", descriptionId: "Lari jarak dikurangi.", pace: "6:20/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 5, label: "Week 5: Speed Development", labelId: "Minggu 5: Pengembangan Kecepatan", totalDistance: 28,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 36, description: "Steady easy run.", descriptionId: "Lari pelan stabil.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 8, duration: 50, description: "10 min warmup, 5 x 800m at 10K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 5 x 800m tempo 10K (400m lari pelan), 10 menit pendinginan.", pace: "5:10-5:30/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 11, duration: 72, description: "Building endurance. Last 2km slightly faster.", descriptionId: "Membangun ketahanan. 2km terakhir sedikit lebih cepat.", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 6, label: "Week 6: Threshold Training", labelId: "Minggu 6: Latihan Ambang", totalDistance: 30,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 36, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Extended Tempo", titleId: "Tempo Panjang", distance: 8, duration: 50, description: "10 min easy, 25 min tempo, 10 min easy. Pushing the tempo duration!", descriptionId: "10 menit pelan, 25 menit tempo, 10 menit pelan. Perpanjang durasi tempo!", pace: "5:20-5:40/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 36, description: "Steady easy.", descriptionId: "Pelan stabil.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 12, duration: 78, description: "Good long run. Practice nutrition and hydration.", descriptionId: "Lari jarak bagus. Latih nutrisi dan hidrasi.", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 7, label: "Week 7: Peak Intensity", labelId: "Minggu 7: Intensitas Puncak", totalDistance: 32,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 42, description: "Moderate easy run.", descriptionId: "Lari pelan sedang.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "VO2Max Intervals", titleId: "Interval VO2Max", distance: 9, duration: 55, description: "10 min warmup, 6 x 800m at 5K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 6 x 800m tempo 5K (400m lari pelan), 10 menit pendinginan.", pace: "5:00-5:20/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 7, duration: 44, description: "10 min easy, 20 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 20 menit tempo, 10 menit pelan.", pace: "5:20-5:40/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 13, duration: 84, description: "Peak long run! Last 3km at goal 10K pace.", descriptionId: "Lari jarak puncak! 3km terakhir dengan tempo target 10K.", pace: "6:00-6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 8, label: "Week 8: Another Recovery Week", labelId: "Minggu 8: Minggu Pemulihan Lagi", totalDistance: 24,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Recovery week — reduced volume.", descriptionId: "Minggu pemulihan — volume dikurangi.", pace: "6:15/km" },
            { day: 2, type: "interval", title: "Light Intervals", titleId: "Interval Ringan", distance: 6, duration: 40, description: "10 min warmup, 4 x 400m at 10K pace (200m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 4 x 400m tempo 10K (200m lari pelan), 10 menit pendinginan.", pace: "5:20-5:40/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 9, duration: 58, description: "Reduced long run.", descriptionId: "Lari jarak dikurangi.", pace: "6:15/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 9, label: "Week 9: Race Simulation", labelId: "Minggu 9: Simulasi Lomba", totalDistance: 28,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 6, duration: 38, description: "Easy with 6 x 20 sec strides.", descriptionId: "Pelan dengan 6 x 20 detik akselerasi.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Race Pace Practice", titleId: "Latihan Tempo Lomba", distance: 8, duration: 48, description: "10 min easy, 5K at goal 10K pace, 5 min easy. Simulate race conditions!", descriptionId: "10 menit pelan, 5K tempo target 10K, 5 menit pelan. Simulasi kondisi lomba!", pace: "5:15-5:30/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 30, description: "Keep it easy.", descriptionId: "Tetap pelan.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 11, duration: 70, description: "Easy long run. Practice your fueling strategy.", descriptionId: "Lari jarak pelan. Latih strategi asupan Anda.", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 3, duration: 20, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 10, label: "Week 10: Race Week! 🏁", labelId: "Minggu 10: Pekan Lomba! 🏁", totalDistance: 18,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 5, duration: 32, description: "Easy with 4 x 20 sec strides.", descriptionId: "Pelan dengan 4 x 20 detik akselerasi.", pace: "6:10/km" },
            { day: 2, type: "easy", title: "Shakeout Run", titleId: "Lari Ringan", distance: 4, duration: 25, description: "Very easy, keep legs fresh.", descriptionId: "Sangat pelan, jaga kaki tetap segar.", pace: "6:20/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Hydrate, eat well, rest.", descriptionId: "Minum cukup, makan baik, istirahat." },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Carb loading, prepare gear.", descriptionId: "Loading karbo, siapkan perlengkapan." },
            { day: 5, type: "easy", title: "Light Jog", titleId: "Lari Ringan", distance: 2, duration: 12, description: "Just to keep the legs moving. Very short and easy.", descriptionId: "Hanya untuk menggerakkan kaki. Sangat singkat dan pelan.", pace: "6:30/km" },
            { day: 6, type: "race", title: "🏁 10K RACE DAY!", titleId: "🏁 HARI LOMBA 10K!", distance: 10, duration: 55, description: "Start conservative, negative splits! You've trained for this — go get that PR! 🏅", descriptionId: "Mulai konservatif, negative split! Anda sudah berlatih — raih PR itu! 🏅", pace: "5:15-5:30/km" },
            { day: 7, type: "recovery", title: "Recovery Walk/Jog", titleId: "Jalan/Lari Pemulihan", distance: 3, duration: 20, description: "Celebrate your achievement! 🎉", descriptionId: "Rayakan pencapaian Anda! 🎉", pace: "7:00/km" },
          ],
        },
      ],
    },
  },

  // ==================== 21K HALF MARATHON ====================
  {
    name: "21K Half Marathon — Endurance Builder",
    distance: "21k",
    level: "intermediate",
    durationWeeks: 12,
    description: "Program 12 minggu untuk mempersiapkan Half Marathon. Fokus pada membangun ketahanan jarak jauh dengan long run progresif, latihan tempo, dan interval. Cocok untuk pelari yang sudah nyaman dengan jarak 10K.",
    schedule: {
      weeks: [
        {
          week: 1, label: "Week 1: Establishing Base", labelId: "Minggu 1: Membangun Basis", totalDistance: 28,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Comfortable conversational pace.", descriptionId: "Tempo ngobrol yang nyaman.", pace: "6:00-6:30/km" },
            { day: 2, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 7, duration: 45, description: "15 min easy, 15 min tempo, 10 min easy.", descriptionId: "15 menit pelan, 15 menit tempo, 10 menit pelan.", pace: "5:30-5:50/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Steady easy effort.", descriptionId: "Usaha pelan stabil.", pace: "6:10-6:30/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 12, duration: 78, description: "Easy long run. Foundation for the weeks ahead.", descriptionId: "Lari jarak pelan. Fondasi untuk minggu-minggu ke depan.", pace: "6:15-6:30/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy recovery.", descriptionId: "Pemulihan sangat pelan." },
          ],
        },
        {
          week: 2, label: "Week 2: Building Volume", labelId: "Minggu 2: Meningkatkan Volume", totalDistance: 32,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 7, duration: 44, description: "Easy with 6 x 20 sec strides.", descriptionId: "Pelan dengan 6 x 20 detik akselerasi.", pace: "6:00-6:20/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 8, duration: 52, description: "10 min warmup, 5 x 800m at 10K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 5 x 800m tempo 10K (400m lari pelan), 10 menit pendinginan.", pace: "5:10-5:30/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Comfortable pace.", descriptionId: "Tempo nyaman.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 14, duration: 92, description: "Easy long run. Practice fueling every 45 min.", descriptionId: "Lari jarak pelan. Latih asupan setiap 45 menit.", pace: "6:15/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 3, label: "Week 3: Extending Tempo", labelId: "Minggu 3: Memperpanjang Tempo", totalDistance: 34,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Steady easy.", descriptionId: "Pelan stabil.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Extended Tempo", titleId: "Tempo Panjang", distance: 9, duration: 58, description: "10 min easy, 25 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 25 menit tempo, 10 menit pelan.", pace: "5:25-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 16, duration: 105, description: "Steady long run. Getting comfortable with longer distances.", descriptionId: "Lari jarak stabil. Mulai nyaman dengan jarak lebih jauh.", pace: "6:10-6:20/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 4, label: "Week 4: Cutback Week", labelId: "Minggu 4: Minggu Pengurangan", totalDistance: 24,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 5, duration: 32, description: "Reduced volume for recovery.", descriptionId: "Volume dikurangi untuk pemulihan.", pace: "6:15/km" },
            { day: 2, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 6, duration: 38, description: "Easy with 4 strides.", descriptionId: "Pelan dengan 4 akselerasi.", pace: "6:10/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 35, description: "Low-impact cardio.", descriptionId: "Kardio low-impact." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 10, duration: 65, description: "Reduced long run.", descriptionId: "Lari jarak dikurangi.", pace: "6:20/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 5, label: "Week 5: Half Distance Week", labelId: "Minggu 5: Minggu Setengah Jarak", totalDistance: 36,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Moderate easy run.", descriptionId: "Lari pelan sedang.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 9, duration: 58, description: "10 min warmup, 6 x 1K at 10K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 6 x 1K tempo 10K (400m lari pelan), 10 menit pendinginan.", pace: "5:15-5:35/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 15K!", titleId: "Lari Jarak — 15K!", distance: 15, duration: 98, description: "Half the race distance! Practice your nutrition plan.", descriptionId: "Setengah jarak lomba! Latih rencana nutrisi Anda.", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 6, label: "Week 6: Strength Phase", labelId: "Minggu 6: Fase Kekuatan", totalDistance: 38,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Steady easy.", descriptionId: "Pelan stabil.", pace: "6:00/km" },
            { day: 2, type: "hill", title: "Hill Repeats", titleId: "Pengulangan Bukit", distance: 8, duration: 52, description: "10 min warmup, 8 x 30 sec hill sprints (jog down), 10 min cooldown.", descriptionId: "10 menit pemanasan, 8 x 30 detik sprint bukit (lari pelan turun), 10 menit pendinginan.", pace: "5:30-6:00/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 8, duration: 52, description: "10 min easy, 20 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 20 menit tempo, 10 menit pelan.", pace: "5:20-5:40/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 17, duration: 112, description: "Steady long run. You're building incredible endurance!", descriptionId: "Lari jarak stabil. Anda sedang membangun ketahanan luar biasa!", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 7, label: "Week 7: Endurance Focus", labelId: "Minggu 7: Fokus Ketahanan", totalDistance: 40,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 10, duration: 62, description: "10 min warmup, 4 x 1.5K at threshold (500m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 4 x 1.5K threshold (500m lari pelan), 10 menit pendinginan.", pace: "5:15-5:35/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Comfortable pace.", descriptionId: "Tempo nyaman.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 18K!", titleId: "Lari Jarak — 18K!", distance: 18, duration: 118, description: "Last 3K at goal HM pace. You're getting close!", descriptionId: "3K terakhir dengan tempo target HM. Anda hampir sampai!", pace: "6:00-6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 8, label: "Week 8: Peak Long Run", labelId: "Minggu 8: Lari Jarak Puncak", totalDistance: 42,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 9, duration: 58, description: "10 min easy, 30 min at HM pace, 10 min easy. Longest tempo yet!", descriptionId: "10 menit pelan, 30 menit tempo HM, 10 menit pelan. Tempo terpanjang!", pace: "5:20-5:40/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Easy.", descriptionId: "Pelan." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Peak Long Run — 20K!", titleId: "Lari Jarak Puncak — 20K!", distance: 20, duration: 130, description: "Your longest run! Confidence booster. Last 5K at goal pace. 💪", descriptionId: "Lari terpanjang Anda! Penambah kepercayaan. 5K terakhir tempo target. 💪", pace: "6:00-6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 9, label: "Week 9: Cutback Week", labelId: "Minggu 9: Minggu Pengurangan", totalDistance: 28,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Reduced volume.", descriptionId: "Volume dikurangi.", pace: "6:10/km" },
            { day: 2, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 7, duration: 44, description: "Easy with 6 strides.", descriptionId: "Pelan dengan 6 akselerasi.", pace: "6:10/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 30, description: "Optional cross training.", descriptionId: "Latihan silang opsional." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 14, duration: 92, description: "Moderate long run.", descriptionId: "Lari jarak sedang.", pace: "6:15/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 10, label: "Week 10: Race Pace Work", labelId: "Minggu 10: Latihan Tempo Lomba", totalDistance: 36,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:05/km" },
            { day: 2, type: "tempo", title: "HM Pace Practice", titleId: "Latihan Tempo HM", distance: 10, duration: 62, description: "10 min easy, 8K at goal HM pace, 10 min easy.", descriptionId: "10 menit pelan, 8K tempo target HM, 10 menit pelan.", pace: "5:20-5:40/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Easy.", descriptionId: "Pelan." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 16K", titleId: "Lari Jarak — 16K", distance: 16, duration: 105, description: "Last 5K at race pace. Getting sharp!", descriptionId: "5K terakhir dengan tempo lomba. Semakin tajam!", pace: "6:00-6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 4, duration: 26, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 11, label: "Week 11: Taper Begins", labelId: "Minggu 11: Taper Dimulai", totalDistance: 26,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Tapering — reducing volume.", descriptionId: "Taper — mengurangi volume.", pace: "6:10/km" },
            { day: 2, type: "tempo", title: "Short Tempo", titleId: "Tempo Singkat", distance: 7, duration: 45, description: "10 min easy, 15 min at HM pace, 10 min easy.", descriptionId: "10 menit pelan, 15 menit tempo HM, 10 menit pelan.", pace: "5:20-5:40/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 5, duration: 32, description: "Easy with 4 strides.", descriptionId: "Pelan dengan 4 akselerasi.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 12K", titleId: "Lari Jarak — 12K", distance: 12, duration: 78, description: "Reduced long run. Keep it easy.", descriptionId: "Lari jarak dikurangi. Tetap pelan.", pace: "6:15/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 12, label: "Week 12: Race Week! 🏁", labelId: "Minggu 12: Pekan Lomba! 🏁", totalDistance: 20,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 5, duration: 32, description: "Easy with 4 x 20 sec strides.", descriptionId: "Pelan dengan 4 x 20 detik akselerasi.", pace: "6:10/km" },
            { day: 2, type: "easy", title: "Shakeout Run", titleId: "Lari Ringan", distance: 4, duration: 25, description: "Very easy, just keeping the legs moving.", descriptionId: "Sangat pelan, hanya menggerakkan kaki.", pace: "6:20/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Hydrate and rest.", descriptionId: "Minum dan istirahat." },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Carb loading begins. Relax and visualize.", descriptionId: "Loading karbo dimulai. Santai dan visualisasi." },
            { day: 5, type: "easy", title: "Light Jog", titleId: "Lari Ringan", distance: 3, duration: 18, description: "Very short and easy. Just to stay loose.", descriptionId: "Sangat singkat dan pelan. Hanya agar tetap longgar.", pace: "6:30/km" },
            { day: 6, type: "race", title: "🏁 HALF MARATHON DAY!", titleId: "🏁 HARI HALF MARATHON!", distance: 21, duration: 130, description: "Start easy, settle into race pace by km 3, stay strong! You've trained for this! 🏅", descriptionId: "Mulai pelan, temukan tempo lomba di km 3, tetap kuat! Anda sudah berlatih! 🏅", pace: "5:30-6:00/km" },
            { day: 7, type: "recovery", title: "Celebration Recovery!", titleId: "Pemulihan Perayaan!", distance: 3, duration: 20, description: "Walk or super easy jog. You did it! 🎉", descriptionId: "Jalan atau lari sangat pelan. Anda berhasil! 🎉", pace: "7:00/km" },
          ],
        },
      ],
    },
  },

  // ==================== 42K FULL MARATHON ====================
  {
    name: "42K Full Marathon — Complete Training",
    distance: "42k",
    level: "advanced",
    durationWeeks: 16,
    description: "Program 16 minggu untuk Marathon penuh. Didesain untuk pelari berpengalaman yang telah menyelesaikan Half Marathon dan siap menghadapi tantangan 42.195 km. Mencakup long run progresif hingga 32K, latihan tempo maraton, dan strategi pacing yang tepat.",
    schedule: {
      weeks: [
        {
          week: 1, label: "Week 1: Building the Foundation", labelId: "Minggu 1: Membangun Fondasi", totalDistance: 35,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Comfortable base-building pace.", descriptionId: "Tempo pembangunan basis yang nyaman.", pace: "6:00-6:30/km" },
            { day: 2, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 10, duration: 62, description: "15 min easy, 20 min tempo, 10 min easy.", descriptionId: "15 menit pelan, 20 menit tempo, 10 menit pelan.", pace: "5:30-5:50/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest and recover.", descriptionId: "Istirahat dan pemulihan." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Steady easy effort.", descriptionId: "Usaha pelan stabil.", pace: "6:10-6:30/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 15, duration: 100, description: "First long run. Easy conversational pace.", descriptionId: "Lari jarak pertama. Tempo ngobrel yang pelan.", pace: "6:15-6:30/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy recovery.", descriptionId: "Pemulihan sangat pelan." },
          ],
        },
        {
          week: 2, label: "Week 2: Establishing Routine", labelId: "Minggu 2: Membangun Rutinitas", totalDistance: 40,
          days: [
            { day: 1, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 8, duration: 52, description: "Easy with 6 x 20 sec strides.", descriptionId: "Pelan dengan 6 x 20 detik akselerasi.", pace: "6:00-6:20/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 10, duration: 64, description: "10 min warmup, 6 x 800m at HM pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 6 x 800m tempo HM (400m lari pelan), 10 menit pendinginan.", pace: "5:15-5:35/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Comfortable pace.", descriptionId: "Tempo nyaman.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 18, duration: 118, description: "Steady long run. Practice fueling every 40-45 min.", descriptionId: "Lari jarak stabil. Latih asupan setiap 40-45 menit.", pace: "6:10-6:20/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 3, label: "Week 3: Volume Increase", labelId: "Minggu 3: Peningkatan Volume", totalDistance: 45,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Moderate easy run.", descriptionId: "Lari pelan sedang.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Extended Tempo", titleId: "Tempo Panjang", distance: 11, duration: 70, description: "10 min easy, 30 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 30 menit tempo, 10 menit pelan.", pace: "5:25-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 20K!", titleId: "Lari Jarak — 20K!", distance: 20, duration: 130, description: "First 20K! Easy pace, practice race nutrition.", descriptionId: "20K pertama! Tempo pelan, latih nutrisi lomba.", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 4, label: "Week 4: Recovery Week", labelId: "Minggu 4: Minggu Pemulihan", totalDistance: 32,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Reduced volume.", descriptionId: "Volume dikurangi.", pace: "6:15/km" },
            { day: 2, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 7, duration: 44, description: "Easy with 4 strides.", descriptionId: "Pelan dengan 4 akselerasi.", pace: "6:15/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 35, description: "Low-impact cardio.", descriptionId: "Kardio low-impact." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run", titleId: "Lari Jarak", distance: 14, duration: 92, description: "Reduced long run.", descriptionId: "Lari jarak dikurangi.", pace: "6:20/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 5, label: "Week 5: Marathon Pace Intro", labelId: "Minggu 5: Perkenalan Tempo Marathon", totalDistance: 46,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Steady easy.", descriptionId: "Pelan stabil.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "Interval Session", titleId: "Latihan Interval", distance: 11, duration: 70, description: "10 min warmup, 5 x 1K at 10K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 5 x 1K tempo 10K (400m lari pelan), 10 menit pendinginan.", pace: "5:10-5:30/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "progression", title: "Progression Run", titleId: "Lari Progresif", distance: 10, duration: 62, description: "Start easy, gradually increase to marathon pace by the end.", descriptionId: "Mulai pelan, tingkatkan bertahap ke tempo marathon di akhir.", pace: "6:00 → 5:40/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run with MP Segment", titleId: "Lari Jarak + Segmen TM", distance: 22, duration: 145, description: "15K easy + 5K at marathon pace + 2K easy cooldown.", descriptionId: "15K pelan + 5K tempo marathon + 2K pendinginan pelan.", pace: "6:10 → 5:35/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 6, label: "Week 6: Strength & Hills", labelId: "Minggu 6: Kekuatan & Bukit", totalDistance: 48,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:00/km" },
            { day: 2, type: "hill", title: "Hill Repeats", titleId: "Pengulangan Bukit", distance: 10, duration: 64, description: "10 min warmup, 8 x 1 min hill sprints (jog down), 10 min cooldown.", descriptionId: "10 menit pemanasan, 8 x 1 menit sprint bukit (lari pelan turun), 10 menit pendinginan.", pace: "5:30-6:00/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "tempo", title: "Tempo Run", titleId: "Lari Tempo", distance: 10, duration: 64, description: "10 min easy, 25 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 25 menit tempo, 10 menit pelan.", pace: "5:25-5:45/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 24K", titleId: "Lari Jarak — 24K", distance: 24, duration: 158, description: "Steady long run. Last 5K at marathon pace.", descriptionId: "Lari jarak stabil. 5K terakhir tempo marathon.", pace: "6:05-6:15/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 7, label: "Week 7: Half Marathon Test", labelId: "Minggu 7: Tes Half Marathon", totalDistance: 52,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Easy.", descriptionId: "Pelan.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "Long Intervals", titleId: "Interval Panjang", distance: 12, duration: 78, description: "10 min warmup, 4 x 2K at threshold (600m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 4 x 2K threshold (600m lari pelan), 10 menit pendinginan.", pace: "5:20-5:40/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Easy effort.", descriptionId: "Usaha ringan.", pace: "6:10/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 26K", titleId: "Lari Jarak — 26K", distance: 26, duration: 172, description: "Including 8K at marathon pace in the middle.", descriptionId: "Termasuk 8K tempo marathon di tengah.", pace: "6:05 → 5:35/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 8, label: "Week 8: Cutback Week", labelId: "Minggu 8: Minggu Pengurangan", totalDistance: 36,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Recovery week.", descriptionId: "Minggu pemulihan.", pace: "6:10/km" },
            { day: 2, type: "tempo", title: "Short Tempo", titleId: "Tempo Singkat", distance: 8, duration: 52, description: "10 min easy, 15 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 15 menit tempo, 10 menit pelan.", pace: "5:30-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "cross", title: "Cross Training", titleId: "Latihan Silang", duration: 35, description: "Optional cross training.", descriptionId: "Latihan silang opsional." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 18K", titleId: "Lari Jarak — 18K", distance: 18, duration: 118, description: "Moderate long run.", descriptionId: "Lari jarak sedang.", pace: "6:15/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 9, label: "Week 9: Building to Peak", labelId: "Minggu 9: Menuju Puncak", totalDistance: 55,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Easy.", descriptionId: "Pelan.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Marathon Pace Run", titleId: "Lari Tempo Marathon", distance: 14, duration: 88, description: "10 min easy, 10K at marathon pace, 10 min easy. Key workout!", descriptionId: "10 menit pelan, 10K tempo marathon, 10 menit pelan. Latihan kunci!", pace: "5:30-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Easy.", descriptionId: "Pelan." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 28K!", titleId: "Lari Jarak — 28K!", distance: 28, duration: 186, description: "Big mileage! Easy pace, fuel well. Last 5K at MP.", descriptionId: "Jarak besar! Tempo pelan, asupan baik. 5K terakhir tempo marathon.", pace: "6:05 → 5:35/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 10, label: "Week 10: Peak Volume", labelId: "Minggu 10: Volume Puncak", totalDistance: 58,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Easy.", descriptionId: "Pelan.", pace: "6:00/km" },
            { day: 2, type: "interval", title: "VO2Max Intervals", titleId: "Interval VO2Max", distance: 12, duration: 78, description: "10 min warmup, 5 x 1K at 5K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 5 x 1K tempo 5K (400m lari pelan), 10 menit pendinginan.", pace: "5:05-5:25/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "progression", title: "Progression Run", titleId: "Lari Progresif", distance: 10, duration: 62, description: "Start very easy, end at marathon pace.", descriptionId: "Mulai sangat pelan, akhiri dengan tempo marathon.", pace: "6:15 → 5:35/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 30K!", titleId: "Lari Jarak — 30K!", distance: 30, duration: 200, description: "Your longest run! Including 10K at MP. This is the key confidence builder! 💪", descriptionId: "Lari terpanjang Anda! Termasuk 10K tempo marathon. Ini pembangun kepercayaan kunci! 💪", pace: "6:00 → 5:35/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 11, label: "Week 11: Peak Long Run", labelId: "Minggu 11: Lari Jarak Puncak", totalDistance: 60,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 10, duration: 62, description: "Easy.", descriptionId: "Pelan.", pace: "6:00/km" },
            { day: 2, type: "tempo", title: "Extended Marathon Pace", titleId: "Tempo Marathon Panjang", distance: 15, duration: 95, description: "10 min easy, 12K at marathon pace, 8 min easy.", descriptionId: "10 menit pelan, 12K tempo marathon, 8 menit pelan.", pace: "5:30-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Easy.", descriptionId: "Pelan." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Peak Long Run — 32K!", titleId: "Lari Jarak Puncak — 32K!", distance: 32, duration: 215, description: "THE big one! 20K easy + 8K MP + 4K easy. You can do this! 🔥", descriptionId: "YANG besar! 20K pelan + 8K tempo marathon + 4K pelan. Anda bisa! 🔥", pace: "6:00 → 5:35/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 12, label: "Week 12: Cutback Week", labelId: "Minggu 12: Minggu Pengurangan", totalDistance: 40,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Recovery week.", descriptionId: "Minggu pemulihan.", pace: "6:10/km" },
            { day: 2, type: "tempo", title: "Short Tempo", titleId: "Tempo Singkat", distance: 9, duration: 58, description: "10 min easy, 15 min tempo, 10 min easy.", descriptionId: "10 menit pelan, 15 menit tempo, 10 menit pelan.", pace: "5:30-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 7, duration: 44, description: "Easy with 4 strides.", descriptionId: "Pelan dengan 4 akselerasi.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 20K", titleId: "Lari Jarak — 20K", distance: 20, duration: 132, description: "Moderate long run. Last 5K at MP.", descriptionId: "Lari jarak sedang. 5K terakhir tempo marathon.", pace: "6:05 → 5:40/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 13, label: "Week 13: Taper Begins", labelId: "Minggu 13: Taper Dimulai", totalDistance: 44,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 8, duration: 50, description: "Taper — reducing volume gradually.", descriptionId: "Taper — mengurangi volume bertahap.", pace: "6:05/km" },
            { day: 2, type: "interval", title: "Light Intervals", titleId: "Interval Ringan", distance: 9, duration: 58, description: "10 min warmup, 4 x 800m at 10K pace (400m jog), 10 min cooldown.", descriptionId: "10 menit pemanasan, 4 x 800m tempo 10K (400m lari pelan), 10 menit pendinginan.", pace: "5:15-5:35/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Easy.", descriptionId: "Pelan." },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 18K", titleId: "Lari Jarak — 18K", distance: 18, duration: 118, description: "Last long-ish run. Keep it comfortable.", descriptionId: "Lari jarak terakhir yang cukup panjang. Tetap nyaman.", pace: "6:10/km" },
            { day: 7, type: "recovery", title: "Recovery Jog", titleId: "Lari Pemulihan", distance: 5, duration: 32, description: "Very easy.", descriptionId: "Sangat pelan." },
          ],
        },
        {
          week: 14, label: "Week 14: Taper Week 2", labelId: "Minggu 14: Taper Minggu 2", totalDistance: 32,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 7, duration: 44, description: "Continuing taper.", descriptionId: "Taper berlanjut.", pace: "6:10/km" },
            { day: 2, type: "tempo", title: "Marathon Pace Rehearsal", titleId: "Latihan Tempo Marathon", distance: 10, duration: 64, description: "10 min easy, 8K at marathon pace, 5 min easy.", descriptionId: "10 menit pelan, 8K tempo marathon, 5 menit pelan.", pace: "5:30-5:45/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 6, duration: 38, description: "Easy with 4 strides.", descriptionId: "Pelan dengan 4 akselerasi.", pace: "6:15/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 6, type: "long", title: "Long Run — 14K", titleId: "Lari Jarak — 14K", distance: 14, duration: 92, description: "Last double-digit run before the race.", descriptionId: "Lari dua digit terakhir sebelum lomba.", pace: "6:10/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest.", descriptionId: "Istirahat penuh." },
          ],
        },
        {
          week: 15, label: "Week 15: Final Taper", labelId: "Minggu 15: Taper Akhir", totalDistance: 20,
          days: [
            { day: 1, type: "easy", title: "Easy Run", titleId: "Lari Pelan", distance: 6, duration: 38, description: "Very light this week.", descriptionId: "Sangat ringan minggu ini.", pace: "6:15/km" },
            { day: 2, type: "easy", title: "Easy Run + Strides", titleId: "Lari Pelan + Akselerasi", distance: 6, duration: 40, description: "Easy with 4 x 20 sec strides. Keep legs snappy.", descriptionId: "Pelan dengan 4 x 20 detik akselerasi. Jaga kaki tetap sigap.", pace: "6:10/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Rest.", descriptionId: "Istirahat." },
            { day: 4, type: "easy", title: "Shakeout Run", titleId: "Lari Ringan", distance: 4, duration: 25, description: "Very easy 25 min jog.", descriptionId: "Lari pelan 25 menit.", pace: "6:20/km" },
            { day: 5, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Hydrate, carb load begins.", descriptionId: "Minum cukup, loading karbo dimulai." },
            { day: 6, type: "easy", title: "Light Jog", titleId: "Lari Ringan", distance: 3, duration: 18, description: "Just to stay loose. Very short.", descriptionId: "Hanya untuk tetap longgar. Sangat singkat.", pace: "6:30/km" },
            { day: 7, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Full rest. Prepare gear, visualize success. 🧘", descriptionId: "Istirahat penuh. Siapkan perlengkapan, visualisasi sukses. 🧘" },
          ],
        },
        {
          week: 16, label: "Week 16: RACE WEEK! 🏁🏃‍♂️", labelId: "Minggu 16: PEKAN LOMBA! 🏁🏃‍♂️", totalDistance: 45,
          days: [
            { day: 1, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Final rest. Trust your training.", descriptionId: "Istirahat terakhir. Percayai latihan Anda." },
            { day: 2, type: "easy", title: "Shakeout Run", titleId: "Lari Ringan", distance: 3, duration: 18, description: "Very easy 15-20 min jog with 3 light strides.", descriptionId: "Lari pelan 15-20 menit dengan 3 akselerasi ringan.", pace: "6:20/km" },
            { day: 3, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Carb loading. Hydrate well. Stay off feet.", descriptionId: "Loading karbo. Minum cukup. Kurangi berdiri." },
            { day: 4, type: "rest", title: "Rest Day", titleId: "Hari Istirahat", description: "Final preparations. Lay out race gear. Early bedtime!", descriptionId: "Persiapan akhir. Siapkan perlengkapan lomba. Tidur awal!" },
            { day: 5, type: "rest", title: "Rest Day — Eve of Race", titleId: "Hari Istirahat — Malam Sebelum Lomba", description: "Light walk only. Eat familiar foods. Visualize crossing that finish line! 🏅", descriptionId: "Hanya jalan ringan. Makan makanan yang biasa. Visualisasi garis finis! 🏅" },
            { day: 6, type: "race", title: "🏁 MARATHON DAY! 42.195K!", titleId: "🏁 HARI MARATHON! 42.195K!", distance: 42, duration: 280, description: "Start slow! First 10K easy, settle into MP by 15K, stay disciplined. You've trained 16 weeks for this moment — ENJOY IT! 🏅🎉", descriptionId: "Mulai pelan! 10K pertama pelan, temukan tempo marathon di 15K, tetap disiplin. Anda berlatih 16 minggu untuk momen ini — NIKMATI! 🏅🎉", pace: "5:35-5:50/km" },
            { day: 7, type: "recovery", title: "Victory Recovery!", titleId: "Pemulihan Kemenangan!", distance: 3, duration: 20, description: "Walk or super easy jog. YOU ARE A MARATHONER! 🎉🏆", descriptionId: "Jalan atau lari sangat pelan. ANDA ADALAH MARATHONER! 🎉🏆", pace: "7:00/km" },
          ],
        },
      ],
    },
  },
];

async function seedPrograms() {
  console.log("📋 Seeding training programs...");

  for (const program of programs) {
    const existing = await db
      .select()
      .from(trainingPrograms);

    const alreadyExists = existing.some(
      (p) => p.distance === program.distance && p.level === program.level
    );

    if (alreadyExists) {
      console.log(`📋 Program ${program.name} already exists, skipping`);
      continue;
    }

    await db.insert(trainingPrograms).values({
      name: program.name,
      distance: program.distance,
      level: program.level,
      durationWeeks: program.durationWeeks,
      description: program.description,
      schedule: program.schedule,
    });
    console.log(`📋 Created program: ${program.name}`);
  }

  console.log("✅ Training programs seeded!");
}

seedPrograms()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });
