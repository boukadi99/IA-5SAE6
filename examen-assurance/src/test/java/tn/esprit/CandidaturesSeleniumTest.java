package tn.esprit;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.configureFor;
import static com.github.tomakehurst.wiremock.client.WireMock.equalTo;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.getRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.put;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.client.WireMock.urlPathMatching;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.File;
import java.time.Duration;

import com.github.tomakehurst.wiremock.WireMockServer;
import com.github.tomakehurst.wiremock.client.WireMock;
import com.github.tomakehurst.wiremock.core.WireMockConfiguration;

import io.github.bonigarcia.wdm.WebDriverManager;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import org.openqa.selenium.Alert;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

public class CandidaturesSeleniumTest {

    private static WireMockServer wireMockServer;
    private static WebDriver driver;
    private static String indexUrl;

    @BeforeAll
    public static void setupAll() {
        // Start WireMock on port 8080 to simulate backend
        wireMockServer = new WireMockServer(WireMockConfiguration.wireMockConfig().port(8080));
        wireMockServer.start();
        configureFor("localhost", 8080);

        // Stub GET /application/listApplications
        String listJson = "[{" +
                "\"id\":1,\"studentId\":\"S123\",\"email\":\"student@example.com\"," +
                "\"internship\":{\"title\":\"Internship A\"},\"status\":\"PENDING\",\"cv\":\"sample.pdf\"}]";

        wireMockServer.stubFor(get(urlEqualTo("/application/listApplications"))
                .willReturn(aResponse()
                        .withHeader("Content-Type", "application/json")
                        .withHeader("Access-Control-Allow-Origin", "*")
                        .   withBody(listJson)));

        // Stub PUT /application/updateStatus/1?status=ACCEPTED
        String updatedJson = "{\"id\":1,\"studentId\":\"S123\",\"email\":\"student@example.com\",\"internship\":{\"title\":\"Internship A\"},\"status\":\"ACCEPTED\",\"cv\":\"sample.pdf\"}";

        wireMockServer.stubFor(put(urlPathMatching("/application/updateStatus/1"))
                .withQueryParam("status", equalTo("ACCEPTED"))
                .willReturn(aResponse()
                        .withHeader("Content-Type", "application/json")
                        .withHeader("Access-Control-Allow-Origin", "*")
                        .withBody(updatedJson)));

        // Stub GET /application/cv/sample.pdf
        wireMockServer.stubFor(get(urlEqualTo("/application/cv/sample.pdf"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader("Content-Type", "application/pdf")
                        .withHeader("Content-Disposition", "attachment; filename=\"sample.pdf\"")
                        .withHeader("Access-Control-Allow-Origin", "*")
                        .withBody("%PDF-1.4\n%Dummy PDF content for tests")));

        // Setup ChromeDriver (headless)
        WebDriverManager.chromedriver().setup();
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new");
        options.addArguments("--disable-gpu");
        options.addArguments("--window-size=1200,800");
        options.addArguments("--allow-file-access-from-files");
        options.addArguments("--disable-web-security");

        driver = new ChromeDriver(options);

        // Resolve the index.html file URL
        File indexFile = new File("src/main/resources/static/index.html");
        indexUrl = indexFile.toURI().toString();
    }

    @AfterAll
    public static void tearDownAll() {
        if (driver != null) {
            driver.quit();
        }
        if (wireMockServer != null) {
            wireMockServer.stop();
        }
    }

    @Test
    public void candidaturesFlow() {
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // 1) Open index page
        driver.get(indexUrl);

        // 2) Click on candidatures link
        WebElement candidaturesLink = wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("a[href='candidatures.html']")));
        candidaturesLink.click();

        // Wait for the candidatures page to load and for the table row to appear
        wait.until(ExpectedConditions.presenceOfElementLocated(By.cssSelector("tbody#applicationTableBody tr[data-id='1']")));

        // 3) Change status dropdown to ACCEPTED for the first application
        WebElement statusSelect = driver.findElement(By.id("status-1"));
        Select select = new Select(statusSelect);
        select.selectByValue("ACCEPTED");

        // 4) Click update status button
        WebElement updateButton = driver.findElement(By.xpath("//tr[@data-id='1']//button[contains(text(),'Update Status')]"));
        updateButton.click();

        // Expect an alert to appear
        Alert alert = wait.until(ExpectedConditions.alertIsPresent());
        assertEquals("Application status updated successfully!", alert.getText());
        alert.accept();

        // Wait until the status cell text becomes ACCEPTED
        boolean statusUpdated = wait.until(ExpectedConditions.textToBe(By.xpath("//tr[@data-id='1']/td[4]"), "ACCEPTED"));
        assertTrue(statusUpdated);

        // 5) Click download CV (opens in a new tab)
        String originalWindow = driver.getWindowHandle();
        driver.findElement(By.xpath("//tr[@data-id='1']//a[text()='Download CV']")).click();

        // Wait for the new window/tab
        wait.until(d -> d.getWindowHandles().size() > 1);

        // Switch to the new window
        for (String handle : driver.getWindowHandles()) {
            if (!handle.equals(originalWindow)) {
                driver.switchTo().window(handle);
                break;
            }
        }

        // Verify current URL is the WireMock CV endpoint
        assertTrue(driver.getCurrentUrl().contains("/application/cv/sample.pdf"));

        // Close the CV tab and switch back
        driver.close();
        driver.switchTo().window(originalWindow);

        // 6) Go back to index page
        WebElement backButton = driver.findElement(By.cssSelector("a.btn.btn-secondary.w-100"));
        backButton.click();

        // Confirm we are back at index.html
        wait.until(d -> d.getCurrentUrl().endsWith("/index.html") || d.getCurrentUrl().endsWith("index.html"));
    }
}
