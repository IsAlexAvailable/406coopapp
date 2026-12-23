import Student from "./models/Student.js";

/**
 * @function getGlobalStats
 * @description Counts the students in each stage of the co-op program
 * @returns {Object} The totals shown on the homepages
 */

export async function getGlobalStats() {
    const [totalStudents, totalActive, totalPendingApproval, totalSeeking, totalInterviewing, totalPlaced] = await Promise.all([
        Student.countDocuments(),
        Student.countDocuments({ isApplicant: false }),
        Student.countDocuments({ isApplicant: true, status: { $ne: "rejected" } }),
        Student.countDocuments({ isApplicant: false, status: { $in: ["accepted", "searching"] } }),
        Student.countDocuments({ isApplicant: false, status: "interviewing" }),
        Student.countDocuments({ isApplicant: false, status: "placed" })
    ]);

    return {
        newPostings: 0,     // job postings are not implemented yet
        openPostings: 0,
        totalStudents,
        totalActive,
        totalPendingApproval,
        totalSeeking,
        totalInterviewing,
        totalPlaced
    };
}

export async function getStudentStats(){ //Make this multi-functional for all Users.
    try {

        const stats = await Student.aggregate([
            {
                $facet: {
                    stats: [
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1},

                            }
                        }
                    ],
                    overallStats: [
                        {
                            $group: {
                                _id: null,
                                totalStudents: { $sum: 1},
                            }
                        }
                    ]
                }
            },
        ]);

        return stats;
    } catch (err) {
        console.error(err);
        throw err;
    }
}