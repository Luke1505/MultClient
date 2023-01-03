using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;

namespace AppInstaller
{
    public class Installer
    {
        public Installer() { }

        public static Task InstallProgram(int installID)
        {
            Dictionary<int, (string name, string Type, string download)> programs = RequestHandler
                .SendRequestAsync("apps/id" + installID)
                .Result;

            // Check if the filepath and type are gettable
            if (
                programs.TryGetValue(
                    installID,
                    out (string name, string Type, string download) value
                )
            )
            {
                // Get the file path or app ID and type of the program
                string download = programs[installID].download;
                string type = programs[installID].Type;
                // Check the type of the program
                switch (type)
                {
                    // Install an MSI file
                    case "msi":
                        DownloadMSI(download);
                        return Task.CompletedTask;

                    // Install an EXE file
                    case "exe":
                        DownloadEXE(download);
                        return Task.CompletedTask;

                    // Install an app from the Microsoft Store
                    case "appx":
                        InstallAppFromMicrosoftStore(download);
                        return Task.CompletedTask;

                    // Install an app with winget
                    case "winget":
                        InstallWinget(download);
                        return Task.CompletedTask;
                }
            }
            else
            {
                Console.WriteLine("Key not found");
                return Task.CompletedTask;
            }

            return Task.CompletedTask;
        }

        static async void DownloadMSI(string url)
        {
            string filePath = "C:\\Downloads\\";
            // Create an HttpClient object to download the file
            using HttpClient client = new HttpClient();

            // Download the file
            HttpResponseMessage response = await client.GetAsync(url);
            Stream stream = await response.Content.ReadAsStreamAsync();
            //get the file name from the url
            string fileName = Path.GetFileName(url);
            //get the file path
            string filepath = Path.Combine(filePath, fileName);
            // Save the file to disk
            using FileStream fileStream = new FileStream(
                filepath,
                FileMode.Create,
                FileAccess.Write,
                FileShare.None,
                4096,
                true
            );
            await stream.CopyToAsync(fileStream);
            //install the msi file
            InstallMSI(filepath);
        }

        static void InstallMSI(string filePath)
        {
            // Create a ProcessStartInfo with the "msiexec" command and the necessary arguments to install the MSI silently in the background
            ProcessStartInfo startInfo = new ProcessStartInfo(
                "msiexec",
                $"/i \"{filePath}\" /qn /norestart /passive"
            );

            // Set the UseShellExecute property to false to run the process in a new window
            startInfo.UseShellExecute = false;

            // Start the process and and wait for it to finish
            Process? process = Process.Start(startInfo);
            if (process != null)
            {
                // Wait for the process to finish
                process.WaitForExit();
                return;
            }
        }

        static async void DownloadEXE(string url)
        {
            string filePath = "C:\\Downloads\\";
            // Create an HttpClient object to download the file
            using HttpClient client = new HttpClient();

            // Download the file
            HttpResponseMessage response = await client.GetAsync(url);
            Stream stream = await response.Content.ReadAsStreamAsync();
            //get the file name from the url
            string fileName = Path.GetFileName(url);
            //get the file path
            string filepath = Path.Combine(filePath, fileName);
            // Save the file to disk
            using FileStream fileStream = new FileStream(
                filepath,
                FileMode.Create,
                FileAccess.Write,
                FileShare.None,
                4096,
                true
            );
            await stream.CopyToAsync(fileStream);
            //install the msi file
            InstallEXE(filepath);
        }

        static void InstallEXE(string filePath)
        {
            // Create a ProcessStartInfo with the file path and the necessary arguments to install the EXE silently in the background
            ProcessStartInfo startInfo = new ProcessStartInfo(filePath, "/s /v/qn");

            // Set the UseShellExecute property to false to run the process in a new window
            startInfo.UseShellExecute = false;

            // Start the process and wait for it to finish
            Process? process = Process.Start(startInfo);
            if (process != null)
            {
                // Wait for the process to finish
                process.WaitForExit();
                return;
            }
        }

        static void InstallAppFromMicrosoftStore(string appId)
        {
            // Create a ProcessStartInfo object to start the winget command
            ProcessStartInfo startInfo = new ProcessStartInfo
            {
                FileName = "winget",
                Arguments = $"install -e --id {appId}",
                CreateNoWindow = true,
                UseShellExecute = false
            };

            // Start the winget command to install the app
            Process? process = Process.Start(startInfo);
            if (process != null)
            {
                // Wait for the process to finish
                process.WaitForExit();
                return;
            }
        }

        static void InstallWinget(string id)
        {
            // Create a ProcessStartInfo object to start the winget command
            ProcessStartInfo startInfo = new ProcessStartInfo
            {
                FileName = "winget",
                Arguments = $"install " + id,
                CreateNoWindow = true,
                UseShellExecute = false
            };

            // Start the winget command to install the app
            Process? process = Process.Start(startInfo);
            if (process != null)
            {
                // Wait for the process to finish
                process.WaitForExit();
                return;
            }
        }
    }
}
